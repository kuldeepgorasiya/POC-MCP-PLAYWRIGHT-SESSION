import React, { useState, useEffect } from "react";

export default function ChatControl({ user }: { user: any }) {
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<string[]>([]);
  const [vncUrl, setVncUrl] = useState<string | null>(null);

  const API_URL = import.meta.env.VITE_API_URL || "";

  // Fetch current session and get assigned VNC port
  useEffect(() => {
    async function loadSession() {
      if (!user?.sessionKey) return;
      try {
        const res = await fetch(`${API_URL}/api/session/current?sessionKey=${user.sessionKey}`);
        const data = await res.json();
        if (data.session?.hostPorts?.vnc) {
          // assuming VNC server is accessible through /vnc.html?host=localhost&port=XXXX
          const host = window.location.hostname;
          const port = data.session.hostPorts.vnc;
          setVncUrl(`http://${host}:6080/vnc.html?host=${host}&port=${port}`);
        }
      } catch (err) {
        console.error("VNC fetch failed", err);
      }
    }
    loadSession();
  }, [user]);

  async function sendCommand(body: any, label: string) {
    setMsgs((m) => [...m, `> ${label}`]);
    try {
      const res = await fetch(`${API_URL}/mcp/event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, sessionKey: user.sessionKey }),
      });
      const data = await res.json();
      setMsgs((m) => [...m, JSON.stringify(data, null, 2)]);
    } catch (err: any) {
      setMsgs((m) => [...m, "error: " + String(err)]);
    }
  }

  async function handleInputCommand(msg: string) {
    const parts = msg.trim().split(" ");
    const cmd = parts[0];
    const arg = parts.slice(1).join(" ");
    let body: any = {};

    if (cmd === "open" || cmd === "navigate") {
      body = { type: "navigate", url: arg };
    } else if (cmd === "click") {
      body = { type: "click", selector: arg };
    } else if (cmd === "type") {
      const sel = parts[1];
      body = { type: "type", selector: sel, text: parts.slice(2).join(" ") };
    } else {
      setMsgs((m) => [...m, "unknown command"]);
      return;
    }
    await sendCommand(body, msg);
  }

  return (
    <div className="chat-control" style={{ display: "flex", gap: "1rem" }}>
      <div style={{ flex: 1, maxWidth: "350px" }}>
        <div className="chatbox" style={{ height: "300px", overflowY: "auto", border: "1px solid #ccc", padding: "8px" }}>
          {msgs.map((m, i) => (
            <div key={i} style={{ whiteSpace: "pre-wrap" }}>
              {m}
            </div>
          ))}
        </div>

        <div className="quick-actions" style={{ marginTop: "10px" }}>
          <button
            onClick={() =>
              sendCommand(
                { type: "navigate", url: "https://example.com" },
                "open example.com"
              )
            }
          >
            🌐 Open Example
          </button>
          <button
            onClick={() =>
              sendCommand({ type: "click", selector: "#login-button" }, "click #login-button")
            }
          >
            🖱️ Click Button
          </button>
          <button
            onClick={() =>
              sendCommand(
                { type: "type", selector: "#username", text: "testuser" },
                "type #username testuser"
              )
            }
          >
            ⌨️ Type Username
          </button>
        </div>

        <div className="input-row" style={{ marginTop: "10px" }}>
          <input
            style={{ width: "80%" }}
            value={input}
            placeholder="Enter command (e.g. open https://...)"
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleInputCommand(input)}
          />
          <button
            onClick={() => {
              handleInputCommand(input);
              setInput("");
            }}
          >
            Send
          </button>
        </div>
      </div>

      {/* Right side — embedded VNC viewer */}
      <div style={{ flex: 2, border: "1px solid #aaa", minHeight: "400px" }}>
        {vncUrl ? (
          <iframe
            src={vncUrl}
            style={{
              width: "100%",
              height: "100%",
              border: "none",
            }}
            title="VNC Viewer"
          />
        ) : (
          <div style={{ textAlign: "center", marginTop: "40px" }}>
            <p>🔄 Waiting for VNC session to start...</p>
          </div>
        )}
      </div>
    </div>
  );
}
