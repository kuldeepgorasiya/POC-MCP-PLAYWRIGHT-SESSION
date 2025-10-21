import express from 'express';
import Redis from 'ioredis';
import axios from 'axios';

const router = express.Router();
const redis = new Redis(process.env.REDIS_URL || 'redis://redis:6379');

/**
 * POST /mcp/event
 * {
 *   "sessionKey": "abc123",
 *   "type": "navigate",
 *   "url": "https://google.com",
 *   "selector": "#btn",
 *   "text": "hello"
 * }
 */
router.post('/event', async (req, res) => {
  const { type, sessionKey, url, selector, text } = req.body || {};

  if (!sessionKey) return res.status(400).json({ error: 'sessionKey required' });

  const raw = await redis.get(`session:${sessionKey}`);
  if (!raw) return res.status(404).json({ error: 'session not found' });

  const session = JSON.parse(raw);
  const cmdPort = session.hostPorts?.cmdPort;
  if (!cmdPort) return res.status(500).json({ error: 'container cmd port not available' });

  try {
    const target = `http://docker-proxy:${cmdPort}/cmd`;
    console.log(`[MCP] → ${target} (${type})`);

    const resp = await axios.post(
      `http://localhost:${cmdPort}/cmd`,
      { type, url, selector, text },
      { timeout: 15000 }
    );

    session.lastActive = Date.now();
    await redis.set(`session:${sessionKey}`, JSON.stringify(session));
    return res.json(resp.data);
  } catch (err: any) {
    console.error('MCP event error:', err.message);
    return res.status(500).json({ error: err.message });
  }
});

export default router;
