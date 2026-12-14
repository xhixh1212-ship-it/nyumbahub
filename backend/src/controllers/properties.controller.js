const db = require('../config/db');
const { unitScope } = require('../utils/scope');
const { cache } = require('../config/redis');

// ── PROPERTIES ──────────────────────────────────────────────────
exports.listProperties = async (req, res) => {
  try {
    const { landlord_id, organization_id } = req.query;
    const uid = req.user.id;
    const role = req.user.role;

    let sql = `SELECT p.*, COUNT(u.id) AS unit_count,
      COUNT(u.id) FILTER (WHERE u.status='occupied') AS occupied_count,
      COUNT(u.id) FILTER (WHERE u.status='vacant') AS vacant_count
      FROM properties p LEFT JOIN units u ON u.property_id = p.id
      WHERE p.is_active = TRUE`;
    const vals = [];

    if (role === 'landlord') { sql += ` AND p.landlord_id = $${vals.length+1}`; vals.push(uid); }
    else if (role === 'agency_admin') { sql += ` AND p.organization_id = $${vals.length+1}`; vals.push(req.user.organization_id); }
    else if (landlord_id) { sql += ` AND p.landlord_id = $${vals.length+1}`; vals.push(landlord_id); }

    sql += ' GROUP BY p.id ORDER BY p.created_at DESC';
    const result = await db.query(sql, vals);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getProperty = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT p.*, u.first_name||' '||u.last_name AS landlord_name
       FROM properties p JOIN users u ON u.id=p.landlord_id WHERE p.id=$1`, [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Property not found' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createProperty = async (req, res) => {
  try {
    const { name, type, address, city, county, latitude, longitude, description, amenities } = req.body;
    const landlord_id = req.user.role === 'landlord' ? req.user.id : req.body.landlord_id;
    const org_id = req.user.organization_id;
    const result = await db.query(
      `INSERT INTO properties (landlord_id,organization_id,name,type,address,city,county,latitude,longitude,description,amenities)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [landlord_id, org_id, name, type||'apartment', address, city, county, latitude||null, longitude||null, description||null, amenities||[]]
    );
    await cache.delPattern(`props:${landlord_id}:*`);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateProperty = async (req, res) => {
  try {
    const fields = ['name','type','address','city','county','latitude','longitude','description','amenities'];
    const updates = []; const vals = [];
    fields.forEach(f => { if (req.body[f] !== undefined) { vals.push(req.body[f]); updates.push(`${f}=$${vals.length}`); } });
    if (!updates.length) return res.status(400).json({ error: 'Nothing to update' });
    vals.push(req.params.id);
    const result = await db.query(`UPDATE properties SET ${updates.join(',')} WHERE id=$${vals.length} RETURNING *`, vals);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// ── UNITS ───────────────────────────────────────────────────────
exports.listUnits = async (req, res) => {
  try {
    const { property_id, status } = req.query;
    const vals = [];
    let sql = `SELECT u.*, pr.name AS property_name, l.id AS lease_id,
      t.first_name||' '||t.last_name AS tenant_name, t.phone AS tenant_phone, t.email AS tenant_email,
      l.start_date, l.end_date, l.monthly_rent AS lease_rent, l.status AS lease_status
      FROM units u
      JOIN properties pr ON pr.id=u.property_id
      LEFT JOIN leases l ON l.unit_id=u.id AND l.status='active'
      LEFT JOIN users t ON t.id=l.tenant_id
      WHERE ` + unitScope(req.user, 'u.id', vals);
    if (property_id) { vals.push(property_id); sql += ` AND u.property_id=$${vals.length}`; }
    if (status) { vals.push(status); sql += ` AND u.status=$${vals.length}`; }
    sql += ' ORDER BY u.unit_number';
    const result = await db.query(sql, vals);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createUnit = async (req, res) => {
  try {
    const { property_id, unit_number, bedrooms, bathrooms, size_sqm, monthly_rent, deposit_months, amenities, allowed_payment_methods } = req.body;
    const result = await db.query(
      `INSERT INTO units (property_id,unit_number,bedrooms,bathrooms,size_sqm,monthly_rent,deposit_months,amenities,allowed_payment_methods)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [property_id, unit_number, bedrooms||1, bathrooms||1, size_sqm||null, monthly_rent, deposit_months||2, amenities||[], allowed_payment_methods||['mpesa','bank_transfer']]
    );
    // Update property total_units
    await db.query('UPDATE properties SET total_units=(SELECT COUNT(*) FROM units WHERE property_id=$1) WHERE id=$1', [property_id]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateUnit = async (req, res) => {
  try {
    const fields = ['unit_number','bedrooms','bathrooms','size_sqm','monthly_rent','deposit_months','status','amenities','allowed_payment_methods','description'];
    const updates = []; const vals = [];
    fields.forEach(f => { if (req.body[f] !== undefined) { vals.push(req.body[f]); updates.push(`${f}=$${vals.length}`); } });
    vals.push(req.params.id);
    const result = await db.query(`UPDATE units SET ${updates.join(',')} WHERE id=$${vals.length} RETURNING *`, vals);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// ── LEASES ──────────────────────────────────────────────────────
exports.listLeases = async (req, res) => {
  try {
    const role = req.user.role; const uid = req.user.id;
    const vals = []; let where;
    if (role === 'tenant') { where = 'WHERE l.tenant_id=$1'; vals.push(uid); }
    else { where = 'WHERE ' + unitScope(req.user, 'l.unit_id', vals); }
    const result = await db.query(
      `SELECT l.*, u.unit_number, p.name AS property_name, p.address AS property_address,
        ll.first_name||' '||ll.last_name AS landlord_name,
        t.first_name||' '||t.last_name AS tenant_name, t.phone AS tenant_phone, t.email AS tenant_email
       FROM leases l
       JOIN units u ON u.id=l.unit_id
       JOIN properties p ON p.id=u.property_id
       JOIN users t ON t.id=l.tenant_id
       JOIN users ll ON ll.id=l.landlord_id
       ${where} ORDER BY l.created_at DESC`, vals);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createLease = async (req, res) => {
  try {
    const { unit_id, tenant_id, start_date, end_date, monthly_rent, deposit_amount, allowed_methods, rent_due_day, late_fee_pct, terms_text } = req.body;
    const ll = await db.query('SELECT p.landlord_id FROM units u JOIN properties p ON p.id=u.property_id WHERE u.id=$1', [unit_id]);
    if (!ll.rows.length) return res.status(404).json({ error: 'Unit not found' });
    const landlord_id = ll.rows[0].landlord_id;

    const lease = await db.transaction(async (client) => {
      const r = await client.query(
        `INSERT INTO leases (unit_id,tenant_id,landlord_id,start_date,end_date,monthly_rent,deposit_amount,allowed_methods,rent_due_day,late_fee_pct,terms_text)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
        [unit_id, tenant_id, landlord_id, start_date, end_date, monthly_rent, deposit_amount, allowed_methods||['mpesa','bank_transfer'], rent_due_day||1, late_fee_pct||0, terms_text||null]
      );
      await client.query(`UPDATE units SET status='occupied' WHERE id=$1`, [unit_id]);
      // Create deposit record
      await client.query(`INSERT INTO deposits (lease_id,tenant_id,landlord_id,amount) VALUES ($1,$2,$3,$4)`,
        [r.rows[0].id, tenant_id, landlord_id, deposit_amount]);
      // Ensure tenant has rental passport
      await client.query(`INSERT INTO rental_passports (tenant_id) VALUES ($1) ON CONFLICT DO NOTHING`, [tenant_id]);
      return r.rows[0];
    });
    res.status(201).json(lease);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.signLease = async (req, res) => {
  try {
    const { role } = req.user;
    const field = role === 'tenant' ? 'tenant_signed_at' : 'landlord_signed_at';
    const result = await db.query(`UPDATE leases SET ${field}=NOW() WHERE id=$1 RETURNING *`, [req.params.id]);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
};


// ── ONBOARDING ──────────────────────────────────────────────────
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const tempPassword = () => crypto.randomBytes(6).toString('base64url');

// Landlord/agency adds a tenant to a unit: creates (or reuses) the tenant account, the lease, deposit record and passport.
exports.onboardTenant = async (req, res) => {
  try {
    const { first_name, last_name, email, phone, unit_id, monthly_rent, start_date, end_date, deposit_amount } = req.body;
    if (!first_name || !last_name || !email || !unit_id || !monthly_rent || !start_date || !end_date)
      return res.status(400).json({ error: 'first_name, last_name, email, unit_id, monthly_rent, start_date, end_date are required' });
    const ll = await db.query('SELECT p.landlord_id FROM units u JOIN properties p ON p.id=u.property_id WHERE u.id=$1', [unit_id]);
    const landlord_id = ll.rows[0].landlord_id;
    const active = await db.query(`SELECT 1 FROM leases WHERE unit_id=$1 AND status='active'`, [unit_id]);
    if (active.rowCount) return res.status(409).json({ error: 'This unit already has an active lease' });

    let password = null;
    const out = await db.transaction(async (client) => {
      let t = (await client.query('SELECT id, role FROM users WHERE email=$1', [email.toLowerCase()])).rows[0];
      if (t && t.role !== 'tenant') { const e = new Error('Email belongs to a non-tenant account'); e.status = 409; throw e; }
      if (!t) {
        password = tempPassword();
        t = (await client.query(
          `INSERT INTO users (first_name,last_name,email,phone,password_hash,role) VALUES ($1,$2,$3,$4,$5,'tenant') RETURNING id`,
          [first_name, last_name, email.toLowerCase(), phone || null, await bcrypt.hash(password, 12)])).rows[0];
      }
      const dep = deposit_amount || monthly_rent * 2;
      const lease = (await client.query(
        `INSERT INTO leases (unit_id,tenant_id,landlord_id,start_date,end_date,monthly_rent,deposit_amount,allowed_methods,rent_due_day,late_fee_pct)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,1,0) RETURNING *`,
        [unit_id, t.id, landlord_id, start_date, end_date, monthly_rent, dep, ['mpesa', 'bank_transfer']])).rows[0];
      await client.query(`UPDATE units SET status='occupied' WHERE id=$1`, [unit_id]);
      await client.query(`INSERT INTO deposits (lease_id,tenant_id,landlord_id,amount) VALUES ($1,$2,$3,$4)`, [lease.id, t.id, landlord_id, dep]);
      await client.query(`INSERT INTO rental_passports (tenant_id) VALUES ($1) ON CONFLICT DO NOTHING`, [t.id]);
      return { tenant_id: t.id, lease };
    });
    res.status(201).json({ ...out, temp_password: password, email: email.toLowerCase() });
  } catch (err) { res.status(err.status || 500).json({ error: err.message }); }
};

// Agency adds a landlord to its portfolio.
exports.onboardLandlord = async (req, res) => {
  try {
    const org = req.user.organization_id;
    if (!org) return res.status(400).json({ error: 'Your account is not linked to an agency' });
    const { first_name, last_name, email, phone, commission_pct } = req.body;
    if (!first_name || !last_name || !email) return res.status(400).json({ error: 'first_name, last_name, email are required' });
    if ((await db.query('SELECT 1 FROM users WHERE email=$1', [email.toLowerCase()])).rowCount)
      return res.status(409).json({ error: 'Email already registered' });
    const password = tempPassword();
    const hash = await bcrypt.hash(password, 12);
    const landlord = await db.transaction(async (client) => {
      const u = (await client.query(
        `INSERT INTO users (first_name,last_name,email,phone,password_hash,role,organization_id) VALUES ($1,$2,$3,$4,$5,'landlord',$6) RETURNING id,email,first_name,last_name`,
        [first_name, last_name, email.toLowerCase(), phone || null, hash, org])).rows[0];
      await client.query('INSERT INTO landlord_agency (landlord_id,organization_id,commission_pct) VALUES ($1,$2,$3)', [u.id, org, commission_pct || 10]);
      return u;
    });
    res.status(201).json({ landlord, temp_password: password });
  } catch (err) { res.status(500).json({ error: err.message }); }
};
