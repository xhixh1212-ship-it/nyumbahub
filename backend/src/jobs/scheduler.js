const cron = require('node-cron');
const db = require('../config/db');
const { sendSMS, sendRentReminder, sendOverdueNotice } = require('../services/sms.service');
const { sendEmail } = require('../services/email.service');
const { sendNotification } = require('../services/notification.service');
const logger = require('../utils/logger');

// ── DAILY: Generate monthly invoices on 1st of each month ───────
cron.schedule('0 6 1 * *', async () => {
  logger.info('[CRON] Generating monthly rent invoices');
  try {
    const leases = await db.query(
      `SELECT l.*, u.unit_number, p.name AS property_name FROM leases l
       JOIN units u ON u.id=l.unit_id JOIN properties p ON p.id=u.property_id
       WHERE l.status='active'`);
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    const dueDate = `${year}-${String(month).padStart(2,'0')}-01`;
    for (const lease of leases.rows) {
      const exists = await db.query(
        `SELECT id FROM invoices WHERE lease_id=$1 AND type='rent' AND EXTRACT(MONTH FROM due_date)=$2 AND EXTRACT(YEAR FROM due_date)=$3`,
        [lease.id, month, year]);
      if (exists.rows.length) continue;
      await db.query(
        `INSERT INTO invoices (lease_id,unit_id,tenant_id,landlord_id,type,amount,tax_amount,total_amount,due_date,description,status)
         VALUES ($1,$2,$3,$4,'rent',$5,$6,$5,$7,$8,'sent')`,
        [lease.id, lease.unit_id, lease.tenant_id, lease.landlord_id, lease.monthly_rent,
         lease.monthly_rent*0.15, dueDate, `Rent — ${month}/${year}`]);
    }
    logger.info(`[CRON] Generated invoices for ${leases.rows.length} leases`);
  } catch (err) { logger.error('[CRON] Invoice generation error', err.message); }
});

// ── DAILY 8AM: Rent reminders (1 day before due) ────────────────
cron.schedule('0 8 * * *', async () => {
  logger.info('[CRON] Sending rent reminders');
  try {
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];
    const invoices = await db.query(
      `SELECT i.*, t.first_name||' '||t.last_name AS tenant_name, t.phone AS tenant_phone, t.email AS tenant_email,
        u.unit_number, p.name AS property_name
       FROM invoices i JOIN users t ON t.id=i.tenant_id
       JOIN leases l ON l.id=i.lease_id JOIN units u ON u.id=l.unit_id JOIN properties p ON p.id=u.property_id
       WHERE i.status='sent' AND DATE(i.due_date)=$1`, [dateStr]);
    for (const inv of invoices.rows) {
      await sendRentReminder({ phone: inv.tenant_phone, tenantName: inv.tenant_name, amount: inv.total_amount, dueDate: dateStr, unitNumber: inv.unit_number });
      await sendNotification({ userId: inv.tenant_id, type: 'rent_due', title: 'Rent due tomorrow',
        body: `KES ${inv.total_amount.toLocaleString()} rent due tomorrow for Unit ${inv.unit_number}` });
      await db.query(`INSERT INTO reminder_logs (lease_id,tenant_id,channel,trigger_day,message,status) VALUES ($1,$2,'sms','day_before','Reminder sent','sent')`,
        [inv.lease_id, inv.tenant_id]);
    }
    logger.info(`[CRON] Sent ${invoices.rows.length} day-before reminders`);
  } catch (err) { logger.error('[CRON] Reminder error', err.message); }
});

// ── DAILY 9AM: Overdue detection and escalation ──────────────────
cron.schedule('0 9 * * *', async () => {
  logger.info('[CRON] Processing overdue invoices');
  try {
    const today = new Date().toISOString().split('T')[0];
    const overdue = await db.query(
      `SELECT i.*, t.phone AS tenant_phone, t.first_name||' '||t.last_name AS tenant_name,
        t.email AS tenant_email, la.id AS landlord_id,
        u.unit_number, NOW()::date - i.due_date AS days_overdue
       FROM invoices i JOIN users t ON t.id=i.tenant_id JOIN users la ON la.id=i.landlord_id
       JOIN leases l ON l.id=i.lease_id JOIN units u ON u.id=l.unit_id
       WHERE i.status='sent' AND i.due_date < $1`, [today]);

    for (const inv of overdue.rows) {
      const days = parseInt(inv.days_overdue);
      // Update status
      await db.query(`UPDATE invoices SET status='overdue' WHERE id=$1`, [inv.id]);

      if (days === 5) {
        await sendOverdueNotice({ phone: inv.tenant_phone, tenantName: inv.tenant_name, amount: inv.total_amount, daysOverdue: days, unitNumber: inv.unit_number });
        await sendNotification({ userId: inv.landlord_id, type: 'rent_overdue', title: `5 days overdue — ${inv.tenant_name}`,
          body: `KES ${inv.total_amount.toLocaleString()} overdue for Unit ${inv.unit_number}` });
      } else if (days === 10) {
        await sendOverdueNotice({ phone: inv.tenant_phone, tenantName: inv.tenant_name, amount: inv.total_amount, daysOverdue: days, unitNumber: inv.unit_number });
        // Add late fee
        if (inv.late_fee_pct > 0) {
          const lateFee = inv.total_amount * (inv.late_fee_pct / 100);
          await db.query(`INSERT INTO invoices (lease_id,unit_id,tenant_id,landlord_id,type,amount,total_amount,due_date,description,status)
            VALUES ($1,$2,$3,$4,'penalty',$5,$5,NOW(),$6,'sent')`,
            [inv.lease_id, inv.unit_id, inv.tenant_id, inv.landlord_id, lateFee, `Late payment fee — ${inv.invoice_number}`]);
        }
      }
    }
    logger.info(`[CRON] Processed ${overdue.rows.length} overdue invoices`);
  } catch (err) { logger.error('[CRON] Overdue error', err.message); }
});

// ── DAILY 7AM: Lease expiry alerts ──────────────────────────────
cron.schedule('0 7 * * *', async () => {
  try {
    const alerts = await db.query(
      `SELECT l.*, t.first_name||' '||t.last_name AS tenant_name, t.phone, t.email,
        la.id AS landlord_id, u.unit_number, p.name AS property_name,
        l.end_date - NOW()::date AS days_left
       FROM leases l JOIN users t ON t.id=l.tenant_id JOIN users la ON la.id=l.landlord_id
       JOIN units u ON u.id=l.unit_id JOIN properties p ON p.id=u.property_id
       WHERE l.status='active' AND l.end_date BETWEEN NOW()::date AND NOW()::date+30`);
    for (const lease of alerts.rows) {
      const days = parseInt(lease.days_left);
      if ([30, 14, 7, 3, 1].includes(days)) {
        await sendNotification({ userId: lease.landlord_id, type: 'lease_expiry',
          title: `Lease expiring in ${days} days — ${lease.tenant_name}`,
          body: `Unit ${lease.unit_number}, ${lease.property_name} lease expires ${new Date(lease.end_date).toLocaleDateString('en-KE')}` });
        await sendNotification({ userId: lease.tenant_id, type: 'lease_expiry',
          title: `Your lease expires in ${days} days`,
          body: `Your lease for Unit ${lease.unit_number} expires on ${new Date(lease.end_date).toLocaleDateString('en-KE')}. Contact your landlord to renew.` });
      }
    }
  } catch (err) { logger.error('[CRON] Lease expiry error', err.message); }
});

logger.info('[CRON] All jobs scheduled');
