const express = require('express');
const bodyParser = require('body-parser');
const Docker = require('dockerode');
const docker = new Docker({ socketPath: '/var/run/docker.sock' });
const app = express();
app.use(bodyParser.json());
const API_KEY = process.env.PROXY_API_KEY || 'proxykey';
function requireKey(req,res,next){ const key=req.headers['x-proxy-key']||req.query.key; if(key!==API_KEY) return res.status(403).json({ error:'invalid proxy key' }); next(); }
app.post('/containers/create', requireKey, async (req,res)=>{ try{ const cfg=req.body; const c=await docker.createContainer(cfg); res.json({ Id: c.id }); }catch(err){ res.status(500).json({ error: String(err) }); } });
app.post('/containers/:id/start', requireKey, async (req,res)=>{ try{ const c=docker.getContainer(req.params.id); await c.start(); res.json({ ok:true }); }catch(err){ res.status(500).json({ error: String(err) }); } });
app.post('/containers/:id/stop', requireKey, async (req,res)=>{ try{ const c=docker.getContainer(req.params.id); await c.stop({ t:5 }).catch(()=>{}); res.json({ ok:true }); }catch(err){ res.status(500).json({ error: String(err) }); } });
app.post('/containers/:id/remove', requireKey, async (req,res)=>{ try{ const c=docker.getContainer(req.params.id); await c.remove({ force:true }).catch(()=>{}); res.json({ ok:true }); }catch(err){ res.status(500).json({ error: String(err) }); } });
app.get('/containers/:id/json', requireKey, async (req,res)=>{ try{ const c=docker.getContainer(req.params.id); const info=await c.inspect(); res.json(info); }catch(err){ res.status(500).json({ error: String(err) }); } });
app.listen(23750, ()=>console.log('docker-proxy listening'));
