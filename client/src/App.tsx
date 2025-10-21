import React, { useState } from 'react';
import Login from './components/Login';
import ChatControl from './components/ChatControl';
import SessionList from './components/SessionList';
import UserDetails from './components/UserDetails';
import AdminPanel from './components/AdminPanel';
import useWS from './hooks/useWS';
export default function App(){ const [user,setUser]=useState<any>(null); const [tab,setTab]=useState('chat'); useWS(user?.username||'anon'); if(!user) return <Login onLogin={setUser}/>; return <div className='app'><div className='tabs'>{['chat','sessions','user','admin'].map(t=> <button key={t} onClick={()=>setTab(t)} className={tab===t?'active':''}>{t}</button>)}</div><div className='panel'>{tab==='chat'&&<ChatControl user={user}/>} {tab==='sessions'&&<SessionList user={user}/>} {tab==='user'&&<UserDetails user={user}/>} {tab==='admin'&&<AdminPanel user={user}/>}</div></div>; }
