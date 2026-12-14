const db = require('../config/db');
const { unitScope } = require('../utils/scope');
const { sendNotification } = require('../services/notification.service');
const { submitEtims, generateKRAReport } = require('../services/kra.service');

// ── DEPOSITS ────────────────────────────────────────────────────
exports.getDeposit = async (req, res) => {
  try {
    const scopeVals = [req.params.lease_id];
    if (req.user.role === 'tenant') scopeVals.push(req.user.id);
    const result = await db.query(
      `SELECT d.*, l.unit_id, u.unit_number, p.name AS property_name,
        t.first_name||' '||t.last_name AS tenant_name,
        cr_in.photos AS move_in_photos, cr_out.photos AS move_out_photos
       FROM deposits d
       JOIN leases l ON l.id=d.lease_id
       JOIN units u ON u.id=l.unit_id
       JOIN properties p ON p.id=u.property_id
       JOIN users t ON t.id=d.tenant_id
       LEFT JOIN condition_reports cr_in ON cr_in.id=d.move_in_report_id
       LEFT JOIN condition_reports cr_out ON cr_out.id=d.move_out_report_id
       WHERE d.lease_id=$1 AND (` + (req.user.role === 'tenant' ? `d.tenant_id=$2` : unitScope(req.user, 'l.unit_id', scopeVals)) + `)`, scopeVals);
    if (!result.rows.length) return res.status(404).json({ error: 'Deposit not found' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.addDeduction = async (req, res) => {
  try {
    const { deposit_id, item, amount, photo_evidence } = req.body;
    const dep = await db.query('SELECT * FROM deposits WHERE id=$1', [deposit_id]);
    if (!dep.rows.length) return res.status(404).json({ error: 'Deposit not found' });
    const deductions = dep.rows[0].deductions || [];
    deductions.push({ id: Date.now(), item, amount, photo_evidence, approved: false, created_at: new Date() });
    const total = deductions.reduce((s, d) => s + Number(d.amount), 0);
    await db.query(
      `UPDATE deposits SET deductions=$1, deduction_total=$2, refund_amount=$3 WHERE id=$4`,
      [JSON.stringify(deductions), total, dep.rows[0].amount - total, deposit_id]);
    await sendNotification({ userId: dep.rows[0].tenant_id, type: 'general',
      title: 'Deposit deduction added', body: `A deduction of KES ${amount} has been proposed for: ${item}. Please review.` });
    res.json({ message: 'Deduction added', deductions });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.approveDeposit = async (req, res) => {
  try {
    await db.query(
      `UPDATE deposits SET tenant_approved_at=NOW(), status='approved' WHERE id=$1`, [req.params.id]);
    res.json({ message: 'Deposit deductions approved' });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.releaseDeposit = async (req, res) => {
  try {
    await db.query(
      `UPDATE deposits SET status='released', released_at=NOW() WHERE id=$1`, [req.params.id]);
    res.json({ message: 'Deposit released' });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// ── DISPUTES ────────────────────────────────────────────────────
exports.listDisputes = async (req, res) => {
  try {
    const uid = req.user.id; const role = req.user.role;
    let where = 'WHERE 1=1'; const vals = [];
    if (role === 'tenant') { where += ` AND d.raised_by=$${vals.length+1}`; vals.push(uid); }
    else if (role === 'landlord') { where += ` AND d.against_user=$${vals.length+1}`; vals.push(uid); }
    else if (role === 'agency_admin') { where += ` AND d.organization_id=$${vals.length+1}`; vals.push(req.user.organization_id); }
    const result = await db.query(
      `SELECT d.*, u1.first_name||' '||u1.last_name AS raised_by_name,
        u2.first_name||' '||u2.last_name AS against_user_name
       FROM disputes d JOIN users u1 ON u1.id=d.raised_by JOIN users u2 ON u2.id=d.against_user
       ${where} ORDER BY d.created_at DESC`, vals);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createDispute = async (req, res) => {
  try {
    const { lease_id, unit_id, against_user, dispute_type, title, description, evidence } = req.body;
    const org = req.user.organization_id;
    const result = await db.query(
      `INSERT INTO disputes (lease_id,unit_id,raised_by,against_user,organization_id,dispute_type,title,description,evidence)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [lease_id||null, unit_id||null, req.user.id, against_user, org||null, dispute_type, title, description, evidence||[]]);
    await sendNotification({ userId: against_user, type: 'dispute',
      title: 'New dispute raised against you', body: `${title} — Please respond within 5 working days.` });
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.resolveDispute = async (req, res) => {
  try {
    const { status, resolution_notes } = req.body;
    const result = await db.query(
      `UPDATE disputes SET status=$1, resolution_notes=$2, resolved_by=$3, resolved_at=NOW() WHERE id=$4 RETURNING *`,
      [status, resolution_notes, req.user.id, req.params.id]);
    const d = result.rows[0];
    await sendNotification({ userId: d.raised_by, type: 'dispute', title: 'Dispute resolved', body: resolution_notes });
    await sendNotification({ userId: d.against_user, type: 'dispute', title: 'Dispute resolved', body: resolution_notes });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// ── VACANCIES ───────────────────────────────────────────────────
exports.listVacancies = async (req, res) => {
  try {
    const { city, county, min_rent, max_rent, bedrooms, amenities, page = 1, limit = 20 } = req.query;
    const offset = (page-1)*limit; const vals = []; let where = 'WHERE v.is_published=TRUE';
    if (city) { where += ` AND LOWER(p.city) LIKE $${vals.length+1}`; vals.push(`%${city.toLowerCase()}%`); }
    if (county) { where += ` AND LOWER(p.county) LIKE $${vals.length+1}`; vals.push(`%${county.toLowerCase()}%`); }
    if (min_rent) { where += ` AND v.monthly_rent >= $${vals.length+1}`; vals.push(min_rent); }
    if (max_rent) { where += ` AND v.monthly_rent <= $${vals.length+1}`; vals.push(max_rent); }
    if (bedrooms) { where += ` AND u.bedrooms = $${vals.length+1}`; vals.push(bedrooms); }
    const result = await db.query(
      `SELECT v.*, p.name AS property_name, p.city, p.county, p.address, p.latitude, p.longitude,
        u.bedrooms, u.bathrooms, u.size_sqm, u.amenities AS unit_amenities,
        la.first_name||' '||la.last_name AS landlord_name,
        org.name AS agency_name
       FROM vacancies v
       JOIN units u ON u.id=v.unit_id
       JOIN properties p ON p.id=v.property_id
       JOIN users la ON la.id=v.landlord_id
       LEFT JOIN organizations org ON org.id=v.organization_id
       ${where} ORDER BY v.created_at DESC LIMIT $${vals.length+1} OFFSET $${vals.length+2}`,
      [...vals, limit, offset]);
    // increment view count (fire & forget)
    result.rows.forEach(r => db.query('UPDATE vacancies SET views_count=views_count+1 WHERE id=$1',[r.id]).catch(()=>{}));
    res.json({ data: result.rows, page: +page, limit: +limit });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createVacancy = async (req, res) => {
  try {
    const { unit_id, property_id, title, description, monthly_rent, deposit_months, available_from, images, amenities } = req.body;
    const landlord_id = req.user.role === 'landlord' ? req.user.id : req.body.landlord_id;
    const result = await db.query(
      `INSERT INTO vacancies (unit_id,property_id,landlord_id,organization_id,title,description,monthly_rent,deposit_months,available_from,images,amenities)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [unit_id, property_id, landlord_id, req.user.organization_id||null, title, description||null,
       monthly_rent, deposit_months||2, available_from||null, images||[], amenities||[]]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.applyVacancy = async (req, res) => {
  try {
    const { vacancy_id, applicant_name, applicant_email, applicant_phone, national_id, employer, monthly_income, move_in_date, message } = req.body;
    const vac = await db.query('SELECT * FROM vacancies WHERE id=$1', [vacancy_id]);
    if (!vac.rows.length) return res.status(404).json({ error: 'Vacancy not found' });
    const v = vac.rows[0];
    const result = await db.query(
      `INSERT INTO applications (vacancy_id,unit_id,landlord_id,applicant_id,applicant_name,applicant_email,applicant_phone,national_id,employer,monthly_income,move_in_date,message)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [vacancy_id, v.unit_id, v.landlord_id, req.user?.id||null, applicant_name, applicant_email, applicant_phone,
       national_id||null, employer||null, monthly_income||null, move_in_date||null, message||null]);
    await sendNotification({ userId: v.landlord_id, type: 'general',
      title: 'New vacancy application', body: `${applicant_name} applied for ${v.title}` });
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// ── NOTIFICATIONS ───────────────────────────────────────────────
exports.listNotifications = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50`, [req.user.id]);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.markRead = async (req, res) => {
  try {
    await db.query(`UPDATE notifications SET is_read=TRUE, read_at=NOW() WHERE user_id=$1 AND id=ANY($2::uuid[])`,
      [req.user.id, req.body.ids]);
    res.json({ message: 'Marked as read' });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.markAllRead = async (req, res) => {
  try {
    await db.query(`UPDATE notifications SET is_read=TRUE, read_at=NOW() WHERE user_id=$1`, [req.user.id]);
    res.json({ message: 'All marked as read' });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// ── RENTAL PASSPORT ─────────────────────────────────────────────
exports.getPassport = async (req, res) => {
  try {
    const tenant_id = req.params.tenant_id || req.user.id;
    const result = await db.query(
      `SELECT rp.*, u.first_name, u.last_name, u.national_id
       FROM rental_passports rp JOIN users u ON u.id=rp.tenant_id
       WHERE rp.tenant_id=$1`, [tenant_id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Passport not found' });
    const history = await db.query(
      `SELECT l.start_date, l.end_date, l.status, l.monthly_rent,
        u.unit_number, p.name AS property_name, p.city,
        la.first_name||' '||la.last_name AS landlord_name,
        (SELECT COUNT(*)::int FROM payments py WHERE py.lease_id=l.id AND py.status='completed') AS payments_made
       FROM leases l
       JOIN units u ON u.id=l.unit_id
       JOIN properties p ON p.id=u.property_id
       JOIN users la ON la.id=l.landlord_id
       WHERE l.tenant_id=$1 ORDER BY l.start_date DESC`, [tenant_id]);
    res.json({ ...result.rows[0], history: history.rows });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// ── UTILITIES ───────────────────────────────────────────────────
exports.listReadings = async (req, res) => {
  try {
    const { unit_id, period_year, period_month } = req.query;
    const vals = []; let where = 'WHERE ' + unitScope(req.user, 'unit_id', vals);
    if (unit_id) { vals.push(unit_id); where += ` AND unit_id=$${vals.length}`; }
    if (period_year) { where += ` AND period_year=$${vals.length+1}`; vals.push(period_year); }
    if (period_month) { where += ` AND period_month=$${vals.length+1}`; vals.push(period_month); }
    const result = await db.query(`SELECT * FROM utility_readings ${where} ORDER BY reading_date DESC`, vals);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createReading = async (req, res) => {
  try {
    const { unit_id, lease_id, reading_date, period_month, period_year,
      water_prev, water_curr, water_rate, electricity_amount, garbage_amount, other_amount, notes } = req.body;
    const water_amount = (water_curr - water_prev) * (water_rate || 30);
    const total = water_amount + (electricity_amount||0) + (garbage_amount||500) + (other_amount||0);
    const result = await db.query(
      `INSERT INTO utility_readings (unit_id,lease_id,reading_date,period_month,period_year,water_prev,water_curr,water_rate,water_amount,electricity_amount,garbage_amount,other_amount,total_amount,notes,recorded_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
      [unit_id, lease_id||null, reading_date, period_month, period_year,
       water_prev||0, water_curr, water_rate||30, water_amount,
       electricity_amount||0, garbage_amount||500, other_amount||0, total, notes||null, req.user.id]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// ── KRA ─────────────────────────────────────────────────────────
exports.getKRASummary = async (req, res) => {
  try {
    const landlord_id = req.user.id;
    const { year } = req.query;
    const result = await db.query(
      `SELECT * FROM kra_records WHERE landlord_id=$1 AND period_year=$2 ORDER BY period_month DESC`,
      [landlord_id, year || new Date().getFullYear()]);
    const totals = await db.query(
      `SELECT SUM(gross_income) AS ytd_gross, SUM(wht_amount) AS ytd_wht, SUM(invoice_count) AS ytd_invoices
       FROM kra_records WHERE landlord_id=$1 AND period_year=$2`,
      [landlord_id, year || new Date().getFullYear()]);
    res.json({ records: result.rows, totals: totals.rows[0] });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.fileKRA = async (req, res) => {
  try {
    const { period_month, period_year } = req.body;
    const report = await generateKRAReport(req.user.id, period_month, period_year);
    await db.query(
      `INSERT INTO kra_records (landlord_id,period_month,period_year,gross_income,wht_amount,net_income,invoice_count,filed_at,status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,NOW(),'filed')
       ON CONFLICT (landlord_id,period_month,period_year)
       DO UPDATE SET filed_at=NOW(), status='filed', gross_income=$4, wht_amount=$5, net_income=$6`,
      [req.user.id, period_month, period_year, report.gross, report.wht, report.net, report.count]);
    res.json({ message: 'KRA return filed successfully', report });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// ── ANALYTICS ───────────────────────────────────────────────────
exports.getDashboard = async (req, res) => {
  try {
    const uid = req.user.id;
    const [units, collected, arrears, maintenance] = await Promise.all([
      db.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE u.status='occupied')::int AS occupied, COUNT(*) FILTER (WHERE u.status='vacant')::int AS vacant FROM units u JOIN properties p ON p.id=u.property_id WHERE p.landlord_id=$1`, [uid]),
      db.query(`SELECT COALESCE(SUM(amount),0) AS total FROM payments WHERE landlord_id=$1 AND status='completed' AND DATE_TRUNC('month',completed_at)=DATE_TRUNC('month',NOW())`, [uid]),
      db.query(`SELECT COALESCE(SUM(total_amount),0) AS total, COUNT(*)::int AS count FROM invoices WHERE landlord_id=$1 AND status='overdue'`, [uid]),
      db.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE priority='urgent')::int AS urgent FROM maintenance_requests m JOIN properties p ON p.id=m.property_id WHERE p.landlord_id=$1 AND m.status NOT IN ('closed','cancelled')`, [uid]),
    ]);
    const monthly = await db.query(
      `SELECT TO_CHAR(DATE_TRUNC('month',completed_at),'Mon YYYY') AS month,
        SUM(amount) AS total FROM payments
       WHERE landlord_id=$1 AND status='completed' AND completed_at >= NOW()-INTERVAL '6 months'
       GROUP BY DATE_TRUNC('month',completed_at) ORDER BY DATE_TRUNC('month',completed_at)`, [uid]);
    res.json({
      units: units.rows[0],
      collected: collected.rows[0].total,
      arrears: arrears.rows[0],
      maintenance: maintenance.rows[0],
      monthly_trend: monthly.rows,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getAgencyDashboard = async (req, res) => {
  try {
    const org_id = req.user.organization_id;
    const [landlords, units, collected, disputes_count] = await Promise.all([
      db.query(`SELECT COUNT(*)::int AS total FROM landlord_agency WHERE organization_id=$1 AND is_active=TRUE`, [org_id]),
      db.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE u.status='occupied')::int AS occupied FROM units u JOIN properties p ON p.id=u.property_id WHERE p.organization_id=$1`, [org_id]),
      db.query(`SELECT COALESCE(SUM(py.amount),0) AS total FROM payments py JOIN leases l ON l.id=py.lease_id JOIN properties p ON p.id=(SELECT property_id FROM units WHERE id=l.unit_id) WHERE p.organization_id=$1 AND py.status='completed' AND DATE_TRUNC('month',py.completed_at)=DATE_TRUNC('month',NOW())`, [org_id]),
      db.query(`SELECT COUNT(*)::int AS total FROM disputes WHERE organization_id=$1 AND status='open'`, [org_id]),
    ]);
    const landlord_breakdown = await db.query(
      `SELECT u.id, u.first_name||' '||u.last_name AS name,
        COUNT(DISTINCT prop.id)::int AS properties,
        COUNT(DISTINCT un.id)::int AS units,
        COALESCE(SUM(py.amount) FILTER (WHERE py.status='completed' AND DATE_TRUNC('month',py.completed_at)=DATE_TRUNC('month',NOW())),0) AS month_collected
       FROM users u
       JOIN landlord_agency la ON la.landlord_id=u.id AND la.organization_id=$1
       LEFT JOIN properties prop ON prop.landlord_id=u.id AND prop.organization_id=$1
       LEFT JOIN units un ON un.property_id=prop.id
       LEFT JOIN leases le ON le.unit_id=un.id
       LEFT JOIN payments py ON py.lease_id=le.id
       GROUP BY u.id ORDER BY month_collected DESC`, [org_id]);
    res.json({
      landlords: landlords.rows[0].total,
      units: units.rows[0],
      month_collected: collected.rows[0].total,
      open_disputes: disputes_count.rows[0].total,
      landlord_breakdown: landlord_breakdown.rows,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.listViewings = async (req, res) => {
  try {
    const vVals = [];
    const result = await db.query(
      `SELECT vw.*, u.unit_number
       FROM viewings vw
       LEFT JOIN vacancies v ON v.id = vw.vacancy_id
       LEFT JOIN units u ON u.id = v.unit_id
       WHERE ` + unitScope(req.user, 'v.unit_id', vVals) + ` ORDER BY vw.scheduled_at ASC LIMIT 100`, vVals);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createViewing = async (req, res) => {
  try {
    const { vacancy_id, applicant_name, applicant_phone, scheduled_at, caretaker_id } = req.body;
    const result = await db.query(
      `INSERT INTO viewings (vacancy_id,caretaker_id,applicant_name,applicant_phone,scheduled_at)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [vacancy_id, caretaker_id||null, applicant_name, applicant_phone, scheduled_at]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateViewing = async (req, res) => {
  try {
    const { status, notes, outcome } = req.body;
    const fields = []; const vals = [];
    if (status !== undefined) { vals.push(status); fields.push(`status=$${vals.length}`); }
    if (notes !== undefined) { vals.push(notes); fields.push(`notes=$${vals.length}`); }
    if (outcome !== undefined) { vals.push(outcome); fields.push(`outcome=$${vals.length}`); }
    if (!fields.length) return res.status(400).json({ error: 'No fields to update' });
    vals.push(req.params.id);
    const result = await db.query(`UPDATE viewings SET ${fields.join(',')} WHERE id=$${vals.length} RETURNING *`, vals);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};
