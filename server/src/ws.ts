import { Server as HttpServer } from 'http';
import WebSocket, { WebSocketServer } from 'ws';

export function setupWS(server: HttpServer){
  const wss = new WebSocketServer({ server });
  const clients = new Map<string, WebSocket>();
  wss.on('connection', (ws, req)=>{ const params = new URL(req.url || '', 'http://localhost').searchParams; const user = params.get('user') || 'anon-'+Math.random().toString(36).slice(2,8); clients.set(user, ws); ws.on('close', ()=> clients.delete(user)); });
  function broadcast(event:string, data:any){ const msg = JSON.stringify({ event, data, ts: Date.now() }); for(const [,ws] of clients){ if(ws.readyState===WebSocket.OPEN) ws.send(msg); } }
  return { broadcast, clients };
}
