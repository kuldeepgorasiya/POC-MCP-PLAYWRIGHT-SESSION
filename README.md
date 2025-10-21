🚀 MCP Playwright VNC Project
A complete multi-session, containerized MCP system with React + TypeScript client, Node.js server, Redis session persistence, WebSocket real-time updates, and Playwright-driven VNC automation.

🧩 System Overview

This project enables a multi-tenant browser control system where each user session runs in an isolated Docker container (VNC + Playwright).
The React client connects to the server via SSE/WebSocket, allowing real-time control of browsers using chat commands.

Architecture Diagram:

React + TypeScript Client (http://localhost:3001)
     ↓ WebSocket + REST API
Node.js Server (http://localhost:3000)
     ↳ Redis (Session Storage)
     ↳ Docker Proxy (creates VNC + Playwright containers)
     ↳ Playwright Container(s)

⚙️ Features

✅ Login & Session-based authentication
✅ Dynamic containerized browser sessions (VNC + Playwright)
✅ Chat-based browser control (open, navigate, click, type)
✅ Real-time session updates via WebSocket
✅ Offline message buffer + reconnect
✅ Session expiry after 5 minutes idle
✅ Admin panel to view & manage all sessions

🧠 Real-Time UX Flow
1️⃣ Login

Visit http://localhost:3001

Login with credentials:

username: alice
password: password123


Server generates sessionKey and stores it in Redis.

2️⃣ Chat Tab

Use chat input to send commands:

open-browser
navigate https://example.com
click #login


Server sends these commands to Playwright running inside your session’s container.

3️⃣ Session Tab

View, Create, Resume, or Kill sessions.

Automatically updates as new sessions are created or expire.

4️⃣ Admin Tab

Shows all sessions for all users.

“Kill All” button terminates all running containers.

5️⃣ Real-Time Updates

Server emits:

session_created

session_expired

session_destroyed

Client receives them instantly via WebSocket.

6️⃣ Offline Buffer

Messages sent while offline are queued in localStorage.

Resent automatically after reconnect.

🛠️ Setup
Prerequisites

Install:

sudo apt install docker docker-compose


Ensure Docker daemon and Redis are running.

🧱 Build and Run
1. Extract Project
unzip mcp-final-project-v5.zip
cd mcp-final-project-v5

2. Build Containers
docker compose build

3. Run Stack
docker compose up

4. Access

Client (React UI): http://localhost:3001

Server API: http://localhost:3000

Redis: internal only (used by server)

💬 Example MCP Client Config

Your config.json.example looks like:

{
  "mcpServers": {
    "playwright-mcp-remote": {
      "disabled": false,
      "timeout": 60,
      "url": "http://localhost:3000/sse",
      "type": "sse",
      "headers": {
        "x-session-key": "<YOUR_SESSION_KEY>",
        "x-username": "<USERNAME>"
      }
    }
  }
}


The React client automatically reads this configuration.

🧪 Local Development

If you want to run the React client locally for faster iteration:

cd client
npm install
npm run dev


Visit http://localhost:5173

🧹 Clean Up

Stop all containers:

docker compose down


Remove unused resources:

docker system prune -f

🔮 Roadmap

 JWT authentication

 Persistent Redis volume

 Browser recording and playback

 Web-based Admin Dashboard for metrics

 Session analytics and logs

📁 Project Structure
mcp-final-project-v5/
├── server/
│   ├── src/
│   │   ├── index.ts
│   │   ├── sessionManager.ts
│   │   ├── dockerProxy.ts
│   │   ├── websocket.ts
│   │   └── routes/
│   │       ├── session.ts
│   │       └── mcpEvent.ts
│   ├── Dockerfile
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── ChatTab.tsx
│   │   │   ├── SessionTab.tsx
│   │   │   ├── UserTab.tsx
│   │   │   └── AdminTab.tsx
│   ├── public/config.json.example
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml
├── README.md
└── .env.example

🧭 Notes

Session idle timeout = 5 min

WebSocket reconnects automatically every 5s if lost

Offline messages queued using localStorage

All logs visible in docker-compose output