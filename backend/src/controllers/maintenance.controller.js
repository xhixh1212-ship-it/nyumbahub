const db = require('../config/db');
const { unitScope } = require('../utils/scope');
const { sendNotification } = require('../services/notification.service');

exports.list = async (req, res) => {
  try {
    const role = req.user.role; const uid = req.user.id;
    const { status, priority, property_id } = req.query;
    const vals = []; let where = 'WHERE 1=1';
    if (role === 'tenant') { where += ` AND m.reported_by=$${vals.length+1}`; vals.push(uid); }
    else if (role === 'caretaker') { vals.push(uid); where += ` AND (m.assigned_to=$${vals.length} OR ` + unitScope(req.user, 'm.unit_id', vals) + ')'; }
    else { where += ' AND ' + unitScope(req.user, 'm.unit_id', vals); }
    if (property_id) { where += ` AND m.property_id=$${vals.length+1}`; vals.push(property_id); }
    if (status) { where += ` AND m.status=$${vals.length+1}`; vals.push(status); }
    if (priority) { where += ` AND m.priority=$${vals.length+1}`; vals.push(priority); }
    const result = await db.query(
      `SELECT m.*, u.unit_number, p.name AS property_name,
        r.first_name||' '||r.last_name AS reported_by_name,
        a.first_name||' '||a.last_name AS assigned_to_name
       FROM maintenance_requests m
       JOIN units u ON u.id=m.unit_id
       JOIN properties p ON p.id=m.property_id
       JOIN users r ON r.id=m.reported_by
       LEFT JOIN users a ON a.id=m.assigned_to
       ${where} ORDER BY CASE m.priority WHEN 'urgent' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 ELSE 4 END, m.created_at DESC`,
      vals);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const { unit_id, title, description, category, priority, images } = req.body;
    const unit = await db.query('SELECT property_id FROM units WHERE id=$1', [unit_id]);
    if (!unit.rows.length) return res.status(404).json({ error: 'Unit not found' });
    const result = await db.query(
      `INSERT INTO maintenance_requests (unit_id,property_id,reported_by,title,description,category,priority,images)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [unit_id, unit.rows[0].property_id, req.user.id, title, description, category||'general', priority||'medium', images||[]]);
    // Notify landlord
    const landlord = await db.query('SELECT landlord_id FROM properties WHERE id=$1', [unit.rows[0].property_id]);
    if (landlord.rows.length) {
      await sendNotification({ userId: landlord.rows[0].landlord_id, type: 'maintenance_update',
        title: `New maintenance request — ${title}`, body: description });
    }
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.update = async (req, res) => {
  try {
    const { status, assigned_to, resolution_notes, actual_cost } = req.body;
    const old = await db.query('SELECT * FROM maintenance_requests WHERE id=$1', [req.params.id]);
    if (!old.rows.length) return res.status(404).json({ error: 'Not found' });
    const fields = []; const vals = [];
    if (status) { vals.push(status); fields.push(`status=$${vals.length}`); }
    if (assigned_to) { vals.push(assigned_to); fields.push(`assigned_to=$${vals.length}`); }
    if (resolution_notes) { vals.push(resolution_notes); fields.push(`resolution_notes=$${vals.length}`); }
    if (actual_cost) { vals.push(actual_cost); fields.push(`actual_cost=$${vals.length}`); }
    if (status === 'fixed') { fields.push(`resolved_at=NOW()`); }
    vals.push(req.params.id);
    const result = await db.query(`UPDATE maintenance_requests SET ${fields.join(',')} WHERE id=$${vals.length} RETURNING *`, vals);
    // Log update
    await db.query(
      `INSERT INTO maintenance_updates (request_id,updated_by,old_status,new_status,note) VALUES ($1,$2,$3,$4,$5)`,
      [req.params.id, req.user.id, old.rows[0].status, status||old.rows[0].status, resolution_notes||null]);
    // Notify reporter
    await sendNotification({ userId: old.rows[0].reported_by, type: 'maintenance_update',
      title: 'Maintenance update', body: `Your request "${old.rows[0].title}" is now: ${status}` });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getUpdates = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT mu.*, u.first_name||' '||u.last_name AS updated_by_name
       FROM maintenance_updates mu JOIN users u ON u.id=mu.updated_by
       WHERE mu.request_id=$1 ORDER BY mu.created_at ASC`, [req.params.id]);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.listContractors = async (req, res) => {
  try {
    const { trade, city } = req.query;
    const vals = []; let where = 'WHERE is_active=TRUE';
    if (trade) { where += ` AND LOWER(trade) LIKE $${vals.length+1}`; vals.push(`%${trade.toLowerCase()}%`); }
    if (city) { where += ` AND LOWER(city) LIKE $${vals.length+1}`; vals.push(`%${city.toLowerCase()}%`); }
    const result = await db.query(`SELECT * FROM contractors ${where} ORDER BY avg_rating DESC, total_jobs DESC`, vals);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};
