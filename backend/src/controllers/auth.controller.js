const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { cache } = require('../config/redis');
const { sendEmail } = require('../services/email.service');
const { v4: uuid } = require('uuid');

const signToken = (userId, role) =>
  jwt.sign({ sub: userId, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const signRefresh = (userId) =>
  jwt.sign({ sub: userId, typ: 'refresh' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' });

exports.register = async (req, res) => {
  try {
    const { first_name, last_name, email, phone, password, invite_token } = req.body;
    const ALLOWED_ROLES = ['landlord', 'tenant', 'agency_admin', 'caretaker'];
    const role = ALLOWED_ROLES.includes(req.body.role) ? req.body.role : 'landlord';
    if (!first_name || !last_name || !email || !password)
      return res.status(400).json({ error: 'first_name, last_name, email, password are required' });

    const exists = await db.findOne('users', { email });
    if (exists) return res.status(409).json({ error: 'Email already registered' });

    const hash = await bcrypt.hash(password, 12);
    const verifyToken = uuid();

    const result = await db.query(
      `INSERT INTO users (first_name, last_name, email, phone, password_hash, role, invite_token)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id, email, role, first_name, last_name`,
      [first_name, last_name, email, phone || null, hash, role, verifyToken]
    );
    const user = result.rows[0];

    // Create rental passport for tenants
    if (role === 'tenant') {
      await db.query('INSERT INTO rental_passports (tenant_id) VALUES ($1)', [user.id]);
    }

    // Handle invite (agency linking)
    if (invite_token) {
      const inviter = await db.findOne('users', { invite_token, role: 'agency_admin' });
      if (inviter?.organization_id) {
        await db.query(
          'INSERT INTO landlord_agency (landlord_id, organization_id) VALUES ($1,$2) ON CONFLICT DO NOTHING',
          [user.id, inviter.organization_id]
        );
      }
    }

    await sendEmail({ to: email, template: 'verify_email', data: { name: first_name, token: verifyToken } });

    const token = signToken(user.id, user.role);
    const refresh = signRefresh(user.id);
    await db.query('UPDATE users SET refresh_token=$1 WHERE id=$2', [refresh, user.id]);

    res.status(201).json({ token, refresh, user: { id: user.id, email, role, first_name, last_name } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const result = await db.query(
      `SELECT u.*, o.name AS org_name, o.plan AS org_plan FROM users u
       LEFT JOIN organizations o ON o.id = u.organization_id
       WHERE u.email = $1`, [email]
    );
    const user = result.rows[0];
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    if (!user.is_active) return res.status(403).json({ error: 'Account disabled' });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    await db.query('UPDATE users SET last_login_at=NOW() WHERE id=$1', [user.id]);

    const token = signToken(user.id, user.role);
    const refresh = signRefresh(user.id);
    await db.query('UPDATE users SET refresh_token=$1 WHERE id=$2', [refresh, user.id]);

    res.json({
      token, refresh,
      user: {
        id: user.id, email: user.email, role: user.role,
        first_name: user.first_name, last_name: user.last_name,
        phone: user.phone, avatar_url: user.avatar_url,
        organization_id: user.organization_id,
        org_name: user.org_name, org_plan: user.org_plan,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.refresh = async (req, res) => {
  try {
    const { refresh } = req.body;
    if (!refresh) return res.status(400).json({ error: 'Refresh token required' });
    const decoded = jwt.verify(refresh, process.env.JWT_SECRET);
    if (decoded.typ !== 'refresh') return res.status(401).json({ error: 'Invalid refresh token' });
    const user = await db.findOne('users', { id: decoded.sub, refresh_token: refresh });
    if (!user) return res.status(401).json({ error: 'Invalid refresh token' });
    const token = signToken(user.id, user.role);
    res.json({ token });
  } catch {
    res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
};

exports.logout = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) await cache.set(`blacklist:${token}`, true, 60 * 60 * 24 * 7);
    await db.query('UPDATE users SET refresh_token=NULL WHERE id=$1', [req.user.id]);
    res.json({ message: 'Logged out' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await db.findOne('users', { email });
    if (!user) return res.json({ message: 'If that email exists, a reset link has been sent.' });
    const token = uuid();
    const exp = new Date(Date.now() + 3600000);
    await db.query('UPDATE users SET reset_token=$1, reset_token_exp=$2 WHERE id=$3', [token, exp, user.id]);
    await sendEmail({ to: email, template: 'reset_password', data: { name: user.first_name, token } });
    res.json({ message: 'Password reset email sent' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    const user = await db.query(
      'SELECT * FROM users WHERE reset_token=$1 AND reset_token_exp > NOW()', [token]
    );
    if (!user.rows.length) return res.status(400).json({ error: 'Invalid or expired token' });
    const hash = await bcrypt.hash(password, 12);
    await db.query('UPDATE users SET password_hash=$1, reset_token=NULL, reset_token_exp=NULL WHERE id=$2', [hash, user.rows[0].id]);
    res.json({ message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.me = async (req, res) => {
  const { password_hash, refresh_token, reset_token, ...safe } = req.user;
  res.json(safe);
};
