# ---------- Stage 1: Build the TypeScript listener ----------
FROM node:20-alpine AS builder

WORKDIR /app
COPY listener/package*.json ./
RUN npm install
COPY listener/tsconfig.json .
COPY listener/src ./src
RUN npm run build

# ---------- Stage 2: Runtime (Playwright + VNC environment) ----------
FROM mcr.microsoft.com/playwright:latest

ENV DEBIAN_FRONTEND=noninteractive
ENV TZ=Etc/UTC
WORKDIR /opt/mcp

# Install required packages
RUN apt-get update && apt-get install -y --no-install-recommends \
    x11vnc xvfb fluxbox wget python3-pip git net-tools novnc websockify tzdata && \
    ln -fs /usr/share/zoneinfo/$TZ /etc/localtime && \
    dpkg-reconfigure --frontend noninteractive tzdata && \
    rm -rf /var/lib/apt/lists/*

# Install only Chromium for Playwright (reduce size)
RUN npx playwright install chromium --with-deps

# Copy the built listener from the builder stage
COPY --from=builder /app/dist /opt/mcp/listener

# Copy and configure the startup script
COPY vnc_start.sh /opt/mcp/vnc_start.sh
RUN chmod +x /opt/mcp/vnc_start.sh

# Expose VNC (5900) and noVNC/Websockify (6901)
EXPOSE 5900 6901

CMD ["/opt/mcp/vnc_start.sh"]
