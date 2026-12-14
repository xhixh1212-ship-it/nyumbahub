const axios = require('axios');
const db = require('../config/db');
const logger = require('../utils/logger');

exports.syncToAccounting = async ({ type, paymentId, invoiceId, landlordId }) => {
  try {
    const integration = await db.findOne('integrations', { user_id: landlordId, status: 'active' });
    if (!integration) return; // No integration connected

    if (integration.provider === 'quickbooks') {
      await syncQuickBooks({ type, paymentId, invoiceId, integration });
    } else if (integration.provider === 'xero') {
      await syncXero({ type, paymentId, invoiceId, integration });
    }
  } catch (err) {
    logger.error('Accounting sync error', err.message);
  }
};

async function syncQuickBooks({ paymentId, invoiceId, integration }) {
  const payment = await db.query(
    `SELECT py.*, i.invoice_number, i.description, t.first_name||' '||t.last_name AS tenant_name
     FROM payments py JOIN invoices i ON i.id=py.invoice_id JOIN users t ON t.id=py.tenant_id
     WHERE py.id=$1`, [paymentId]);
  if (!payment.rows.length) return;
  const p = payment.rows[0];

  const qbBaseUrl = process.env.QB_ENVIRONMENT === 'production'
    ? 'https://quickbooks.api.intuit.com'
    : 'https://sandbox-quickbooks.api.intuit.com';

  // Post payment to QuickBooks
  await axios.post(
    `${qbBaseUrl}/v3/company/${integration.config?.realm_id}/payment`,
    {
      TotalAmt: p.amount,
      CustomerRef: { name: p.tenant_name },
      Line: [{ Amount: p.amount, LinkedTxn: [{ TxnId: p.invoice_number, TxnType: 'Invoice' }] }],
    },
    { headers: { Authorization: `Bearer ${integration.access_token}`, 'Content-Type': 'application/json', Accept: 'application/json' } }
  );
  await db.query(`UPDATE integrations SET last_sync_at=NOW() WHERE id=$1`, [integration.id]);
  logger.info(`QuickBooks sync: payment ${paymentId}`);
}

async function syncXero({ paymentId, invoiceId, integration }) {
  // Xero sync stub — same pattern as QuickBooks
  logger.info(`Xero sync: payment ${paymentId} (stub)`);
}

exports.refreshQBToken = async (userId) => {
  const integration = await db.findOne('integrations', { user_id: userId, provider: 'quickbooks' });
  if (!integration?.refresh_token) return;
  try {
    const creds = Buffer.from(`${process.env.QB_CLIENT_ID}:${process.env.QB_CLIENT_SECRET}`).toString('base64');
    const { data } = await axios.post('https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer',
      `grant_type=refresh_token&refresh_token=${integration.refresh_token}`,
      { headers: { Authorization: `Basic ${creds}`, 'Content-Type': 'application/x-www-form-urlencoded' } });
    await db.query(
      `UPDATE integrations SET access_token=$1, refresh_token=$2, token_expires_at=NOW()+INTERVAL '1 hour', updated_at=NOW() WHERE id=$3`,
      [data.access_token, data.refresh_token, integration.id]);
  } catch (err) {
    logger.error('QB token refresh error', err.message);
    await db.query(`UPDATE integrations SET status='error', error_message=$1 WHERE id=$2`, [err.message, integration.id]);
  }
};
