require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const logger = require('./utils/logger');
const routes = require('./routes');

// Start cron jobs
require('./jobs/scheduler');

const fs = require('fs');
if (process.env.NODE_ENV === 'production' && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
  console.error('FATAL: JWT_SECRET must be set to a random string of at least 32 characters in production');
  process.exit(1);
}
['photos', 'documents', 'avatars'].forEach((d) => fs.mkdirSync(path.join(__dirname, '../uploads', d), { recursive: true }));

const app = express();
app.set('trust proxy', 1); // behind Render's proxy: use the real client IP for rate limiting

// ── SECURITY ────────────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
}));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300, message: { error: 'Too many requests' } }));
// Stricter limit on credential endpoints to slow brute-force attempts
app.use(['/api/auth/login', '/api/auth/register', '/api/auth/forgot-password'],
  rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { error: 'Too many attempts, try again later' } }));

// ── PARSING & COMPRESSION ───────────────────────────────────────
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('combined', { stream: { write: msg => logger.info(msg.trim()) } }));

// ── STATIC FILES ────────────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ── HEALTH CHECK ────────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', app: 'NyumbaHub API', version: '1.0.0', time: new Date().toISOString() }));

// ── API ROUTES ──────────────────────────────────────────────────
app.use('/api', routes);

// ── 404 ─────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` }));

// ── ERROR HANDLER ────────────────────────────────────────────────
app.use((err, req, res, next) => {
  logger.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => logger.info(`NyumbaHub API running on port ${PORT} [${process.env.NODE_ENV}]`));

module.exports = app;
