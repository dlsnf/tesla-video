FROM node:24-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    ffmpeg \
    procps \
    python3 \
    python3-venv \
    ca-certificates \
    curl \
  && python3 -m venv /opt/media-tools \
  && /opt/media-tools/bin/pip install --no-cache-dir "yt-dlp[default]==2026.12.12" \
  && ln -s /opt/media-tools/bin/yt-dlp /usr/local/bin/yt-dlp \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY server ./server
COPY public ./public

EXPOSE 8742

HEALTHCHECK --interval=30s --timeout=8s --start-period=20s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8742/api/health || exit 1

USER node

CMD ["node", "server/server.js"]
