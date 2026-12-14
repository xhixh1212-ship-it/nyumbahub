const db = require('../config/db');
const { unitScope } = require('../utils/scope');
const { submitEtims } = require('../services/kra.service');

exports.listInvoices = async (req, res) => {
  try {
    const role = req.user.role; const uid = req.user.id;
    const { status, type, lease_id, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    const vals = []; let where = 'WHERE 1=1';

    if (role === 'tenant') { where += ` AND i.tenant_id=$${vals.length+1}`; vals.push(uid); }
    else { where += ' AND ' + unitScope(req.user, 'i.unit_id', vals); }
    if (status) { where += ` AND i.status=$${vals.length+1}`; vals.push(status); }
    if (type) { where += ` AND i.type=$${vals.length+1}`; vals.push(type); }
    if (lease_id) { where += ` AND i.lease_id=$${vals.length+1}`; vals.push(lease_id); }

    const result = await db.query(
      `SELECT i.*, t.first_name||' '||t.last_name AS tenant_name, u.unit_number, p.name AS property_name
       FROM invoices i
       LEFT JOIN users t ON t.id=i.tenant_id
       LEFT JOIN units u ON u.id=i.unit_id
       LEFT JOIN properties p ON p.id=u.property_id
       ${where} ORDER BY i.due_date DESC LIMIT $${vals.length+1} OFFSET $${vals.length+2}`,
      [...vals, limit, offset]
    );
    res.json({ data: result.rows, page: +page, limit: +limit });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createInvoice = async (req, res) => {
  try {
    const { lease_id, unit_id, tenant_id, type, amount, due_date, description, line_items } = req.body;
    const landlord_id = req.user.role === 'landlord' ? req.user.id : req.body.landlord_id;
    const tax = type === 'rent' ? amount * 0.15 : 0; // 15% WHT on rent
    const result = await db.query(
      `INSERT INTO invoices (lease_id,unit_id,tenant_id,landlord_id,type,amount,tax_amount,total_amount,due_date,description,line_items,status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'sent') RETURNING *`,
      [lease_id, unit_id, tenant_id, landlord_id, type||'rent', amount, tax, amount, due_date, description, JSON.stringify(line_items||[])]
    );
    // Auto-submit eTIMS for rent invoices
    if (type === 'rent') submitEtims(result.rows[0]).catch(() => {});
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.generateMonthlyInvoices = async (req, res) => {
  try {
    const { month, year } = req.body;
    const landlord_id = req.user.id;
    const dueDate = `${year}-${String(month).padStart(2,'0')}-01`;

    const leases = await db.query(
      `SELECT l.*, u.unit_number FROM leases l JOIN units u ON u.id=l.unit_id
       WHERE l.landlord_id=$1 AND l.status='active'`, [landlord_id]);

    const created = [];
    for (const lease of leases.rows) {
      // Skip if already created
      const exists = await db.query(
        `SELECT id FROM invoices WHERE lease_id=$1 AND type='rent' AND EXTRACT(MONTH FROM due_date)=$2 AND EXTRACT(YEAR FROM due_date)=$3`,
        [lease.id, month, year]);
      if (exists.rows.length) continue;
      const inv = await db.query(
        `INSERT INTO invoices (lease_id,unit_id,tenant_id,landlord_id,type,amount,tax_amount,total_amount,due_date,description,status)
         VALUES ($1,$2,$3,$4,'rent',$5,$6,$5,$7,$8,'sent') RETURNING *`,
        [lease.id, lease.unit_id, lease.tenant_id, landlord_id, lease.monthly_rent, lease.monthly_rent*0.15, dueDate, `Rent — ${month}/${year}`]
      );
      created.push(inv.rows[0]);
      submitEtims(inv.rows[0]).catch(() => {});
    }
    res.json({ created: created.length, invoices: created });
  } catch (err) { res.status(500).json({ error: err.message }); }
};
