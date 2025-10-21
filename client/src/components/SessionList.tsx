import React, { useEffect, useState } from 'react';
import axios from 'axios';
export default function SessionList({ user }:{ user:any }){ const [sessions,setSessions]=useState<any[]>([]); async function load(){ const r=await axios.get('/api/admin/sessions'); setSessions(r.data.sessions||[]); } useEffect(()=>{ load(); },[]); return (<div><button onClick={load}>Refresh</button><ul>{sessions.map(s=><li key={s.sessionId}>{s.username} - {s.sessionId} - {s.containerId}</li>)}</ul></div>); }
