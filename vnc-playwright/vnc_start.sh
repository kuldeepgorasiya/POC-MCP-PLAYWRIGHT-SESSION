#!/bin/bash
set -e

export DISPLAY=:1
export RESOLUTION=1280x720x24

echo "[VNC] Starting Xvfb on $DISPLAY with resolution $RESOLUTION"
Xvfb :1 -screen 0 $RESOLUTION &
sleep 1

echo "[VNC] Starting Fluxbox window manager"
fluxbox >/tmp/fluxbox.log 2>&1 &

echo "[MCP] Starting Node listener"
node /opt/mcp/listener/mcp-listener.js >/tmp/mcp-listener.log 2>&1 &

echo "[VNC] Starting x11vnc server"
x11vnc -display :1 -forever -shared -nopw -rfbport 5900 -bg -o /tmp/x11vnc.log

echo "[noVNC] Starting WebSockify on port 6901"
websockify --web=/usr/share/novnc/ 6901 localhost:5900 >/tmp/websockify.log 2>&1 &

echo "[READY] VNC running on port 5900, WebSocket on 6901"
tail -f /tmp/x11vnc.log
