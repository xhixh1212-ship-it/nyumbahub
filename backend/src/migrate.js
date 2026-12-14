// Idempotent bootstrap: applies the schema once, optionally loads demo data.
// Run automatically on Render before the server starts.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

(async () => {
  if (!process.env.DATABASE_URL) { console.error('DATABASE_URL is not set'); process.exit(1); }
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' && process.env.DATABASE_SSL !== 'false' ? { rejectUnauthorized: false } : false,
  });
  try {
    const exists = (await pool.query(`SELECT to_regclass('public.users') AS t`)).rows[0].t;
    if (exists) {
      console.log('[migrate] schema already present - skipping');
    } else {
      console.log('[migrate] applying schema...');
      await pool.query(fs.readFileSync(path.join(__dirname, '../db/001_schema.sql'), 'utf8'));
      console.log('[migrate] schema applied');
      if (process.env.SEED_DEMO === 'true') {
        console.log('[migrate] SEED_DEMO=true - loading demo data (demo logins use a public password; do not use for real data)');
        await pool.query(fs.readFileSync(path.join(__dirname, '../db/002_seed.sql'), 'utf8'));
      }
    }
  } catch (e) {
    console.error('[migrate] failed:', e.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
