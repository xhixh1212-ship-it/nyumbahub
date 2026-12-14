const logger = require('../utils/logger');

let sms = null;
try {
  if (process.env.AT_API_KEY) {
    const AfricasTalking = require('africastalking');
    const at = AfricasTalking({ apiKey: process.env.AT_API_KEY, username: process.env.AT_USERNAME });
    sms = at.SMS;
  }
} catch {}

exports.sendSMS = async ({ to, message }) => {
  if (!sms) { logger.info(`[SMS DEV] → ${to}: ${message.slice(0,60)}...`); return; }
  try {
    const recipients = Array.isArray(to) ? to : [to];
    const normalized = recipients.map(p => p.startsWith('+') ? p : `+${p.replace(/^0/, '254')}`);
    return await sms.send({ to: normalized, message, from: process.env.AT_SENDER_ID });
  } catch (err) { logger.error('SMS error', err.message); }
};

exports.sendRentReminder = async ({ phone, tenantName, amount, dueDate, unitNumber }) => {
  const message = `Dear ${tenantName}, your rent of KES ${Number(amount).toLocaleString()} for Unit ${unitNumber} is due on ${dueDate}. NyumbaHub.`;
  return exports.sendSMS({ to: phone, message });
};

exports.sendPaymentConfirmation = async ({ phone, tenantName, amount, reference }) => {
  const message = `Dear ${tenantName}, payment of KES ${Number(amount).toLocaleString()} received. Ref: ${reference}. NyumbaHub.`;
  return exports.sendSMS({ to: phone, message });
};

exports.sendOverdueNotice = async ({ phone, tenantName, amount, daysOverdue, unitNumber }) => {
  const message = `NOTICE: Dear ${tenantName}, your rent of KES ${Number(amount).toLocaleString()} for Unit ${unitNumber} is ${daysOverdue} days overdue. NyumbaHub.`;
  return exports.sendSMS({ to: phone, message });
};
