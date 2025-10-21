async function createVnc(sessionKey:string, username:string){
  const sessionId = uuidv4();

  const cfg = {
    Image: VNC_IMAGE,
    name: `vnc_${sessionId}`,
    Env: [
      `MCP_SESSION_ID=${sessionId}`,
      `MCP_SESSION_KEY=${sessionKey}`
    ],
    ExposedPorts: {
      '5900/tcp': {},
      '8123/tcp': {}
    },
    HostConfig: {
      PortBindings: {
        '5900/tcp': [{ HostPort: '' }],
        '8123/tcp': [{ HostPort: '' }]
      },
      AutoRemove: true,
    }
  };

  const headers = { 'x-proxy-key': DOCKER_KEY };

  const r = await axios.post(`${DOCKER_PROXY}/containers/create`, cfg, { headers });
  const id = r.data.Id;
  await axios.post(`${DOCKER_PROXY}/containers/${id}/start`, {}, { headers });

  const info = await axios.get(`${DOCKER_PROXY}/containers/${id}/json`, { headers });
  const ports = info.data.NetworkSettings?.Ports || {};

  const mapped = {
    cmdPort: ports['8123/tcp']?.[0]?.HostPort || null,
    vnc: ports['5900/tcp']?.[0]?.HostPort || null
  };

  const session = {
    sessionId,
    sessionKey,
    username,
    containerId: id,
    hostPorts: mapped,
    createdAt: Date.now(),
    lastActive: Date.now()
  };

  await redis.set(`session:${sessionKey}`, JSON.stringify(session));
  await redis.set(`sessionById:${sessionId}`, JSON.stringify(session));
  return session;
}
