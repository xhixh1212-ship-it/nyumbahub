const logger = require('../utils/logger');

let client = null;

const connect = async () => {
  if (client) return;
  try {
    const { createClient } = require('redis');
    client = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379', socket: { connectTimeout: 2000 } });
    client.on('error', () => { client = null; }); // silent — Redis is optional in dev
    await client.connect();
    logger.info('Redis connected');
  } catch {
    client = null;
    logger.warn('Redis unavailable — running without cache (fine for development)');
  }
};

const cache = {
  get: async (key) => {
    try { if (!client) return null; const v = await client.get(key); return v ? JSON.parse(v) : null; }
    catch { return null; }
  },
  set: async (key, value, ttlSeconds = 300) => {
    try { if (client) await client.setEx(key, ttlSeconds, JSON.stringify(value)); }
    catch {}
  },
  del: async (key) => {
    try { if (client) await client.del(key); }
    catch {}
  },
  delPattern: async (pattern) => {
    try { if (!client) return; const keys = await client.keys(pattern); if (keys.length) await client.del(keys); }
    catch {}
  },
};

module.exports = { cache, connect };
