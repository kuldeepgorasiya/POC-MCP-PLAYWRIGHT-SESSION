import express from 'express';
import Redis from 'ioredis';
const router = express.Router();
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
router.get('/sessions', async (req,res)=>{ const keys = await redis.keys('sessionById:*'); const out = []; for(const k of keys) out.push(JSON.parse(await redis.get(k)||'{}')); res.json({ sessions: out }); });
router.post('/kill-all', async (req,res)=>{ const keys = await redis.keys('sessionById:*'); for(const k of keys){ const s = JSON.parse(await redis.get(k)||'{}'); if(s.containerId){ /* skip for demo */ } await redis.del(`session:${s.sessionKey}`); await redis.del(k); } res.json({ ok:true }); });
export default router;
