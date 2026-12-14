const { Pool } = require('pg');
const logger = require('../utils/logger');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  ssl: process.env.NODE_ENV === 'production' && process.env.DATABASE_SSL !== 'false' ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  logger.error('Unexpected DB pool error', err);
});

const db = {
  query: async (text, params) => {
    const start = Date.now();
    try {
      const res = await pool.query(text, params);
      const duration = Date.now() - start;
      if (duration > 1000) logger.warn(`Slow query (${duration}ms): ${text.substring(0, 100)}`);
      return res;
    } catch (err) {
      logger.error('DB query error', { text: text.substring(0, 100), err: err.message });
      throw err;
    }
  },

  getClient: () => pool.connect(),

  transaction: async (callback) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  // Shorthand helpers
  findOne: async (table, conditions = {}, fields = '*') => {
    const keys = Object.keys(conditions);
    const vals = Object.values(conditions);
    const where = keys.length ? 'WHERE ' + keys.map((k, i) => `${k} = $${i + 1}`).join(' AND ') : '';
    const res = await pool.query(`SELECT ${fields} FROM ${table} ${where} LIMIT 1`, vals);
    return res.rows[0] || null;
  },

  findMany: async (table, conditions = {}, options = {}) => {
    const keys = Object.keys(conditions);
    const vals = Object.values(conditions);
    const where = keys.length ? 'WHERE ' + keys.map((k, i) => `${k} = $${i + 1}`).join(' AND ') : '';
    const order = options.orderBy ? `ORDER BY ${options.orderBy}` : '';
    const limit = options.limit ? `LIMIT ${options.limit}` : '';
    const offset = options.offset ? `OFFSET ${options.offset}` : '';
    const res = await pool.query(`SELECT ${options.fields || '*'} FROM ${table} ${where} ${order} ${limit} ${offset}`, vals);
    return res.rows;
  },
};

module.exports = db;
