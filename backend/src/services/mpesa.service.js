const axios = require('axios');
const logger = require('../utils/logger');

const BASE = process.env.MPESA_ENV === 'production'
  ? 'https://api.safaricom.co.ke'
  : 'https://sandbox.safaricom.co.ke';

async function getToken() {
  const key = process.env.MPESA_CONSUMER_KEY;
  const secret = process.env.MPESA_CONSUMER_SECRET;
  const creds = Buffer.from(`${key}:${secret}`).toString('base64');
  const { data } = await axios.get(`${BASE}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${creds}` },
  });
  return data.access_token;
}

function getTimestamp() {
  return new Date().toISOString().replace(/[-T:.Z]/g, '').slice(0, 14);
}

function getPassword(timestamp) {
  const raw = `${process.env.MPESA_SHORTCODE}${process.env.MPESA_PASSKEY}${timestamp}`;
  return Buffer.from(raw).toString('base64');
}

exports.initiateSTK = async ({ phone, amount, reference }) => {
  try {
    const token = await getToken();
    const timestamp = getTimestamp();
    const password = getPassword(timestamp);
    // Normalize phone: 0712... → 254712...
    const normalized = phone.replace(/^0/, '254').replace(/^\+/, '');
    const { data } = await axios.post(
      `${BASE}/mpesa/stkpush/v1/processrequest`,
      {
        BusinessShortCode: process.env.MPESA_SHORTCODE,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: Math.ceil(amount),
        PartyA: normalized,
        PartyB: process.env.MPESA_SHORTCODE,
        PhoneNumber: normalized,
        CallBackURL: process.env.MPESA_CALLBACK_URL,
        AccountReference: `NH-${reference.slice(0, 8).toUpperCase()}`,
        TransactionDesc: 'NyumbaHub Rent Payment',
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return data;
  } catch (err) {
    logger.error('M-Pesa STK error', err.response?.data || err.message);
    throw new Error(err.response?.data?.errorMessage || 'M-Pesa request failed');
  }
};

exports.checkSTKStatus = async (checkoutRequestId) => {
  const token = await getToken();
  const timestamp = getTimestamp();
  const password = getPassword(timestamp);
  const { data } = await axios.post(
    `${BASE}/mpesa/stkpushquery/v1/query`,
    { BusinessShortCode: process.env.MPESA_SHORTCODE, Password: password, Timestamp: timestamp, CheckoutRequestID: checkoutRequestId },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return data;
};
