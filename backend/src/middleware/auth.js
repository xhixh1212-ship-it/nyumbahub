const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { cache } = require('../config/redis');

const verifyToken = async (req, res, next) => {
  try {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'No token provided' });
    const token = auth.split(' ')[1];

    // Check blacklist
    const blacklisted = await cache.get(`blacklist:${token}`).catch(() => null);
    if (blacklisted) return res.status(401).json({ error: 'Token revoked' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.typ === 'refresh') return res.status(401).json({ error: 'Invalid token type' });

    // Attach user from DB (with org info)
    const result = await db.query(
      `SELECT u.*, o.name AS org_name, o.plan AS org_plan, o.slug AS org_slug
       FROM users u LEFT JOIN organizations o ON o.id = u.organization_id
       WHERE u.id = $1 AND u.is_active = TRUE`,
      [decoded.sub]
    );
    if (!result.rows.length) return res.status(401).json({ error: 'User not found' });
    req.user = result.rows[0];
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') return res.status(401).json({ error: 'Token expired' });
    return res.status(401).json({ error: 'Invalid token' });
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return res.status(403).json({ error: `Required role: ${roles.join(' or ')}` });
  next();
};

const requireSelf = (paramKey = 'id') => (req, res, next) => {
  if (req.user.id !== req.params[paramKey] && req.user.role !== 'superadmin')
    return res.status(403).json({ error: 'Access denied' });
  next();
};

module.exports = { verifyToken, requireRole, requireSelf };
