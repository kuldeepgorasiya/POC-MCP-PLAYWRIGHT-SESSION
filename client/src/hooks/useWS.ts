import { useEffect, useRef } from 'react';
export default function useWS(username:string){ useEffect(()=>{ if(!username) return; let ws: WebSocket | null = null; let reconnectMs = 1000; const outBuffer: any[] = []; function connect(){ ws = new WebSocket(`ws://localhost:3000?user=${username}`); ws.onopen = ()=>{ console.log('ws open'); // flush buffer
    while(outBuffer.length){ ws!.send(JSON.stringify(outBuffer.shift())); }
  };
  ws.onmessage = (ev)=>{ const d = JSON.parse(ev.data); console.log('ws msg', d); };
  ws.onclose = ()=>{ console.log('ws closed, reconnect in', reconnectMs); setTimeout(connect, reconnectMs); reconnectMs = Math.min(30000, reconnectMs*2); };
 }
 connect(); return ()=>{ if(ws) ws.close(); } }, [username]); }
