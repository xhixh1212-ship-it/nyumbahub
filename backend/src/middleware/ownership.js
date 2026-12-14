const db = require('../config/db');
const { unitScope } = require('../utils/scope');

const getId = (req, src) => { const [w, k] = src.split(':'); return (w === 'body' ? req.body : req.params)[k]; };
const deny = (res) => res.status(404).json({ error: 'Not found' });

// Allow only if the unit the target resource belongs to is visible to the user.
// `sql` must select a `unit_id` column for the id passed as $1.
exports.guardUnit = (src, sql) => async (req, res, next) => {
  try {
    if (req.user.role === 'superadmin') return next();
    const id = getId(req, src);
    if (!id) return res.status(400).json({ error: `${src.split(':')[1]} is required` });
    const vals = [id];
    const r = await db.query(`SELECT 1 FROM (${sql}) x WHERE ${unitScope(req.user, 'x.unit_id', vals)}`, vals);
    return r.rowCount ? next() : deny(res);
  } catch (e) { return res.status(400).json({ error: 'Invalid reference' }); }
};

// Custom check: `sql` gets ($1 = id, $2 = user id, $3 = organization id) and must return a row to allow.
exports.guardSql = (src, sql, { roles } = {}) => async (req, res, next) => {
  try {
    if (req.user.role === 'superadmin') return next();
    if (roles && !roles.includes(req.user.role)) return deny(res);
    const id = getId(req, src);
    if (!id) return res.status(400).json({ error: `${src.split(':')[1]} is required` });
    // Every bind parameter must be referenced or Postgres rejects the statement.
    const r = await db.query(`SELECT 1 FROM (${sql}) q WHERE ($1::uuid, $2::uuid, $3::uuid) IS NOT NULL OR TRUE`,
      [id, req.user.id, req.user.organization_id || null]);
    return r.rowCount ? next() : deny(res);
  } catch (e) { return res.status(400).json({ error: 'Invalid reference' }); }
};

const UNIT = 'SELECT $1::uuid AS unit_id';
exports.unitBody = (f = 'unit_id') => exports.guardUnit(`body:${f}`, UNIT);
exports.leaseUnit = (src) => exports.guardUnit(src, 'SELECT unit_id FROM leases WHERE id=$1');
exports.propertyGuard = (src) => exports.guardSql(src,
  `SELECT 1 FROM properties WHERE id=$1 AND (landlord_id=$2 OR organization_id=$3)`);
