import React, { useState } from 'react';
import axios from 'axios';
export default function Login({ onLogin }:{ onLogin:any }){ const [u,setU]=useState('alice'); const [p,setP]=useState('password123'); async function doLogin(){ try{ const r=await axios.post('/api/session/login', { username:u, password:p }); if(r.data && r.data.sessionKey) onLogin({ username:u, sessionKey: r.data.sessionKey }); }catch(e){ alert('login failed'); } }
 return <div className='login'><h2>Login</h2><input value={u} onChange={e=>setU(e.target.value)} /><input type='password' value={p} onChange={e=>setP(e.target.value)} /><button onClick={doLogin}>Login</button></div>; }
