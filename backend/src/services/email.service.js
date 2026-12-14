const sgMail = require('@sendgrid/mail');
const logger = require('../utils/logger');
if (process.env.SENDGRID_API_KEY) sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const TEMPLATES = {
  verify_email: (data) => ({
    subject: 'Verify your NyumbaHub email',
    html: `<h2>Hello ${data.name},</h2><p>Click below to verify your email.</p><a href="${process.env.APP_URL}/verify?token=${data.token}" style="background:#0F4C35;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none">Verify Email</a><p>NyumbaHub Team</p>`,
  }),
  reset_password: (data) => ({
    subject: 'Reset your NyumbaHub password',
    html: `<h2>Hello ${data.name},</h2><p>Click below to reset your password. This link expires in 1 hour.</p><a href="${process.env.APP_URL}/reset-password?token=${data.token}" style="background:#D83434;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none">Reset Password</a>`,
  }),
  rent_invoice: (data) => ({
    subject: `Rent Invoice ${data.invoice_number} — NyumbaHub`,
    html: `<h2>Rent Invoice</h2><p>Dear ${data.tenant_name},</p><p>Invoice <b>${data.invoice_number}</b> for KES <b>${data.amount?.toLocaleString()}</b> is due on <b>${data.due_date}</b>.</p><p>Unit: ${data.unit_number} | Property: ${data.property_name}</p><p>Pay via M-Pesa Paybill <b>${process.env.MPESA_SHORTCODE}</b>.</p>`,
  }),
  payment_receipt: (data) => ({
    subject: `Payment Receipt ${data.reference} — NyumbaHub`,
    html: `<h2>Payment Confirmed ✓</h2><p>Dear ${data.name},</p><p>We have received KES <b>${data.amount?.toLocaleString()}</b> via ${data.method}.</p><p>Reference: <b>${data.reference}</b></p><p>Thank you for using NyumbaHub.</p>`,
  }),
  dispute_raised: (data) => ({
    subject: `Dispute Raised: ${data.title} — NyumbaHub`,
    html: `<h2>A dispute has been raised</h2><p>${data.description}</p><p>Please log in to respond within 5 working days.</p>`,
  }),
  tenant_invite: (data) => ({
    subject: `You've been invited to NyumbaHub — ${data.property_name}`,
    html: `<h2>Welcome to NyumbaHub</h2><p>Dear ${data.name}, your landlord has set you up on NyumbaHub for ${data.property_name}, Unit ${data.unit_number}.</p><a href="${process.env.APP_URL}/register?invite=${data.token}">Complete Registration</a>`,
  }),
};

exports.sendEmail = async ({ to, template, data, subject, html }) => {
  try {
    const tmpl = template ? TEMPLATES[template]?.(data) : { subject, html };
    if (!tmpl) throw new Error(`Unknown template: ${template}`);
    if (!process.env.SENDGRID_API_KEY) { logger.info(`[EMAIL DEV] ${template} → ${to}`); return; }
    await sgMail.send({
      to, from: { email: process.env.EMAIL_FROM, name: process.env.EMAIL_FROM_NAME || 'NyumbaHub' },
      subject: tmpl.subject, html: tmpl.html,
    });
    logger.info(`Email sent: ${template || 'custom'} → ${to}`);
  } catch (err) {
    logger.error('Email error', err.message);
  }
};
