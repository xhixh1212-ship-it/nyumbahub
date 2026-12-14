const db = require('../config/db');
const { unitScope } = require('../utils/scope');
const mpesaService = require('../services/mpesa.service');
const stripeService = require('../services/stripe.service');
const { sendNotification } = require('../services/notification.service');
const { generateReceipt } = require('../services/pdf.service');
const { syncToAccounting } = require('../services/accounting.service');

// ── INITIATE PAYMENT ────────────────────────────────────────────
exports.initiatePayment = async (req, res) => {
  try {
    const { invoice_id, method, amount, phone, bank_reference, card_token, split } = req.body;
    const tenant = req.user;

    const invoice = await db.query(
      `SELECT i.*, l.allowed_methods FROM invoices i JOIN leases l ON l.id=i.lease_id WHERE i.id=$1`,
      [invoice_id]
    );
    if (!invoice.rows.length) return res.status(404).json({ error: 'Invoice not found' });
    const inv = invoice.rows[0];

    if (!inv.allowed_methods.includes(method))
      return res.status(400).json({ error: `Payment method '${method}' not allowed by landlord` });

    // Create pending payment record
    const paymentResult = await db.query(
      `INSERT INTO payments (invoice_id, lease_id, tenant_id, landlord_id, amount, method, status, description)
       VALUES ($1,$2,$3,$4,$5,$6,'pending',$7) RETURNING *`,
      [invoice_id, inv.lease_id, tenant.id, inv.landlord_id, amount || inv.total_amount, method, `Payment for ${inv.description}`]
    );
    const payment = paymentResult.rows[0];

    let providerResponse = {};

    if (method === 'mpesa') {
      const stkRes = await mpesaService.initiateSTK({ phone, amount: payment.amount, reference: payment.id });
      providerResponse = stkRes;
      await db.query(`UPDATE payments SET provider_reference=$1, mpesa_phone=$2, provider_response=$3 WHERE id=$4`,
        [stkRes.CheckoutRequestID, phone, JSON.stringify(stkRes), payment.id]);
      return res.json({ payment_id: payment.id, checkout_request_id: stkRes.CheckoutRequestID, message: 'STK push sent to ' + phone });
    }

    if (method === 'card') {
      const charge = await stripeService.charge({ amount: payment.amount, token: card_token, description: inv.description });
      await db.query(
        `UPDATE payments SET status='completed', provider_reference=$1, provider_response=$2, completed_at=NOW() WHERE id=$3`,
        [charge.id, JSON.stringify(charge), payment.id]
      );
      await _onPaymentSuccess(payment.id, inv);
      return res.json({ payment_id: payment.id, status: 'completed', reference: charge.id });
    }

    if (method === 'bank_transfer') {
      await db.query(`UPDATE payments SET status='processing', bank_reference=$1 WHERE id=$2`, [bank_reference, payment.id]);
      return res.json({ payment_id: payment.id, status: 'processing', message: 'Bank transfer recorded. Will be confirmed on receipt.' });
    }

    if (method === 'airtel_money') {
      // Airtel Money integration stub
      await db.query(`UPDATE payments SET status='processing', mpesa_phone=$1 WHERE id=$2`, [phone, payment.id]);
      return res.json({ payment_id: payment.id, status: 'processing', message: 'Airtel Money request sent' });
    }

    res.json({ payment_id: payment.id, status: 'pending' });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// ── M-PESA CALLBACK ─────────────────────────────────────────────
exports.mpesaCallback = async (req, res) => {
  try {
    const { Body } = req.body;
    const stk = Body?.stkCallback;
    if (!stk) return res.json({ ResultCode: 0 });

    const checkoutId = stk.CheckoutRequestID;
    const resultCode = stk.ResultCode;

    const payment = await db.query(`SELECT * FROM payments WHERE provider_reference=$1`, [checkoutId]);
    if (!payment.rows.length) return res.json({ ResultCode: 0 });
    const pay = payment.rows[0];

    if (resultCode === 0) {
      const meta = stk.CallbackMetadata?.Item || [];
      const mpesaCode = meta.find(i => i.Name === 'MpesaReceiptNumber')?.Value;
      const amount = meta.find(i => i.Name === 'Amount')?.Value;
      await db.query(
        `UPDATE payments SET status='completed', mpesa_code=$1, amount=$2, provider_response=$3, completed_at=NOW() WHERE id=$4`,
        [mpesaCode, amount, JSON.stringify(stk), pay.id]
      );
      const inv = await db.query('SELECT * FROM invoices WHERE id=$1', [pay.invoice_id]);
      await _onPaymentSuccess(pay.id, inv.rows[0]);
    } else {
      await db.query(`UPDATE payments SET status='failed', failed_reason=$1 WHERE id=$2`, [stk.ResultDesc, pay.id]);
    }
    res.json({ ResultCode: 0, ResultDesc: 'Success' });
  } catch (err) { res.status(500).json({ ResultCode: 1, ResultDesc: err.message }); }
};

// ── LIST PAYMENTS ───────────────────────────────────────────────
exports.listPayments = async (req, res) => {
  try {
    const role = req.user.role; const uid = req.user.id;
    const { lease_id, status, method, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    const vals = []; let where = 'WHERE 1=1';

    if (role === 'tenant') { where += ` AND p.tenant_id=$${vals.length+1}`; vals.push(uid); }
    else { where += ' AND ' + unitScope(req.user, 'l.unit_id', vals); }
    if (lease_id) { where += ` AND p.lease_id=$${vals.length+1}`; vals.push(lease_id); }
    if (status) { where += ` AND p.status=$${vals.length+1}`; vals.push(status); }
    if (method) { where += ` AND p.method=$${vals.length+1}`; vals.push(method); }

    const result = await db.query(
      `SELECT p.*, i.invoice_number, i.description AS invoice_desc,
        t.first_name||' '||t.last_name AS tenant_name, t.phone AS tenant_phone,
        un.unit_number, pr.name AS property_name
       FROM payments p
       JOIN invoices i ON i.id=p.invoice_id
       JOIN users t ON t.id=p.tenant_id
       JOIN leases l ON l.id=p.lease_id
       JOIN units un ON un.id=l.unit_id
       JOIN properties pr ON pr.id=un.property_id
       ${where} ORDER BY p.created_at DESC LIMIT $${vals.length+1} OFFSET $${vals.length+2}`,
      [...vals, limit, offset]
    );
    res.json({ data: result.rows, page: +page, limit: +limit });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// ── CONFIRM BANK TRANSFER (landlord manually confirms) ───────────
exports.confirmBankTransfer = async (req, res) => {
  try {
    const { payment_id } = req.params;
    const result = await db.query(
      `UPDATE payments SET status='completed', completed_at=NOW() WHERE id=$1 AND method='bank_transfer' RETURNING *`,
      [payment_id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Payment not found' });
    const pay = result.rows[0];
    const inv = await db.query('SELECT * FROM invoices WHERE id=$1', [pay.invoice_id]);
    await _onPaymentSuccess(pay.id, inv.rows[0]);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// ── INTERNAL: on payment success ────────────────────────────────
async function _onPaymentSuccess(paymentId, invoice) {
  try {
    // Mark invoice paid
    await db.query(`UPDATE invoices SET status='paid', paid_at=NOW() WHERE id=$1`, [invoice.id]);

    // Generate PDF receipt
    const receiptUrl = await generateReceipt(paymentId);
    await db.query(`UPDATE payments SET receipt_url=$1 WHERE id=$1`, [receiptUrl, paymentId]);

    // Send notifications
    await sendNotification({
      userId: invoice.tenant_id,
      type: 'payment_received',
      title: 'Payment confirmed',
      body: `Your payment of KES ${invoice.total_amount} has been received. Receipt sent.`,
    });
    await sendNotification({
      userId: invoice.landlord_id,
      type: 'payment_received',
      title: 'Rent payment received',
      body: `KES ${invoice.total_amount} received for invoice ${invoice.invoice_number}.`,
    });

    // Sync to QuickBooks/Xero
    await syncToAccounting({ type: 'payment', paymentId, invoiceId: invoice.id, landlordId: invoice.landlord_id });
  } catch (e) { /* non-fatal */ }
}
