const db = require('../config/db');
const { unitScope } = require('../utils/scope');
const { sendNotification } = require('../services/notification.service');
const { generateConditionPDF } = require('../services/pdf.service');

exports.list = async (req, res) => {
  try {
    const { unit_id, lease_id, type } = req.query;
    const vals = []; let where = 'WHERE 1=1';
    if (req.user.role === 'tenant') { where += ` AND cr.lease_id IN (SELECT id FROM leases WHERE tenant_id=$${vals.length+1})`; vals.push(req.user.id); }
    else { where += ' AND ' + unitScope(req.user, 'cr.unit_id', vals); }
    if (unit_id) { where += ` AND cr.unit_id=$${vals.length+1}`; vals.push(unit_id); }
    if (lease_id) { where += ` AND cr.lease_id=$${vals.length+1}`; vals.push(lease_id); }
    if (type) { where += ` AND cr.type=$${vals.length+1}`; vals.push(type); }
    const result = await db.query(
      `SELECT cr.*, u.unit_number, p.name AS property_name,
        up.first_name||' '||up.last_name AS uploaded_by_name
       FROM condition_reports cr
       JOIN units u ON u.id=cr.unit_id
       JOIN properties p ON p.id=u.property_id
       JOIN users up ON up.id=cr.uploaded_by
       ${where} ORDER BY cr.created_at DESC`, vals);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const { unit_id, lease_id, type, photos, notes, overall_condition, gps_latitude, gps_longitude, device_info } = req.body;
    const result = await db.query(
      `INSERT INTO condition_reports (unit_id,lease_id,uploaded_by,type,photos,notes,overall_condition,gps_latitude,gps_longitude,device_info,report_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,CURRENT_DATE) RETURNING *`,
      [unit_id, lease_id||null, req.user.id, type, JSON.stringify(photos||[]), notes||null,
       overall_condition||'good', gps_latitude||null, gps_longitude||null, JSON.stringify(device_info||{})]);
    const report = result.rows[0];

    // Link to deposit
    if (type === 'move_in') {
      await db.query(`UPDATE deposits SET move_in_report_id=$1 WHERE lease_id=$2`, [report.id, lease_id]);
    } else if (type === 'move_out') {
      await db.query(`UPDATE deposits SET move_out_report_id=$1 WHERE lease_id=$2`, [report.id, lease_id]);
    }

    // Notify landlord + tenant to sign
    const lease = await db.query('SELECT landlord_id, tenant_id FROM leases WHERE id=$1', [lease_id]);
    if (lease.rows.length) {
      const { landlord_id, tenant_id } = lease.rows[0];
      await sendNotification({ userId: landlord_id, type: 'general', title: 'Condition report ready',
        body: `A ${type.replace('_',' ')} condition report has been uploaded. Please review and sign.` });
      await sendNotification({ userId: tenant_id, type: 'general', title: 'Condition report ready',
        body: `Your ${type.replace('_',' ')} condition report is ready. Please review and sign.` });
    }
    res.status(201).json(report);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.sign = async (req, res) => {
  try {
    const role = req.user.role;
    const field = role === 'landlord' ? 'landlord_signed_at' : role === 'tenant' ? 'tenant_signed_at' : 'caretaker_signed_at';
    await db.query(`UPDATE condition_reports SET ${field}=NOW() WHERE id=$1`, [req.params.id]);

    // Lock report when all 3 parties signed
    const report = await db.query(
      `SELECT * FROM condition_reports WHERE id=$1`, [req.params.id]);
    const r = report.rows[0];
    if (r.landlord_signed_at && r.tenant_signed_at && r.caretaker_signed_at) {
      const pdfUrl = await generateConditionPDF(r.id);
      await db.query(`UPDATE condition_reports SET is_locked=TRUE, pdf_url=$1 WHERE id=$2`, [pdfUrl, r.id]);
    }
    res.json({ message: 'Signed successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
};
