// ── NOTIFICATION SERVICE ────────────────────────────────────────
const db = require('../config/db');
const logger = require('../utils/logger');

exports.sendNotification = async ({ userId, type, title, body, data = {} }) => {
  try {
    await db.query(
      `INSERT INTO notifications (user_id, type, title, body, data) VALUES ($1,$2,$3,$4,$5)`,
      [userId, type, title, body, JSON.stringify(data)]
    );
    // Future: push via WebSocket / Firebase here
  } catch (err) {
    logger.error('Notification error', err.message);
  }
};
