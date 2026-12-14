const axios = require('axios');
const db = require('../config/db');
const logger = require('../utils/logger');

exports.submitEtims = async (invoice) => {
  try {
    const payload = {
      invoiceNumber: invoice.invoice_number,
      sellerPin: process.env.ETIMS_PIN,
      buyerPin: '',
      invoiceDate: new Date(invoice.created_at).toISOString().split('T')[0],
      totalAmount: invoice.total_amount,
      taxAmount: invoice.tax_amount,
      netAmount: invoice.amount,
      description: invoice.description,
    };
    const { data } = await axios.post(`${process.env.ETIMS_API_URL}/invoices`, payload, {
      headers: { 'x-api-key': process.env.ETIMS_API_KEY, 'Content-Type': 'application/json' },
      timeout: 10000,
    });
    await db.query(
      `UPDATE invoices SET etims_number=$1, etims_submitted=TRUE, etims_submitted_at=NOW() WHERE id=$2`,
      [data.etimsNumber || data.invoiceNumber, invoice.id]
    );
    logger.info(`eTIMS submitted: ${invoice.invoice_number} → ${data.etimsNumber}`);
    return data;
  } catch (err) {
    logger.error('eTIMS submission error', { invoice: invoice.invoice_number, error: err.message });
  }
};

exports.generateKRAReport = async (landlord_id, period_month, period_year) => {
  const result = await db.query(
    `SELECT COALESCE(SUM(i.total_amount),0) AS gross,
      COALESCE(SUM(i.tax_amount),0) AS wht,
      COUNT(*)::int AS count
     FROM invoices i
     WHERE i.landlord_id=$1 AND i.type='rent' AND i.status='paid'
       AND EXTRACT(MONTH FROM i.due_date)=$2 AND EXTRACT(YEAR FROM i.due_date)=$3`,
    [landlord_id, period_month, period_year]
  );
  const row = result.rows[0];
  return { gross: row.gross, wht: row.wht, net: row.gross - row.wht, count: row.count };
};
