FROM node:22-bookworm-slim AS dependencies

WORKDIR /app

COPY package*.json ./

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && npm ci --omit=dev \
    && npm cache clean --force \
    && apt-get purge -y --auto-remove python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

FROM node:22-bookworm-slim

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000

WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules
COPY package*.json ./
COPY app.js ./
COPY musik.js ./
COPY suara.js ./
COPY lirik.js ./
COPY providers ./providers
COPY public ./public
COPY sessions/.gitkeep ./sessions/.gitkeep
COPY tmp/.gitkeep ./tmp/.gitkeep

# [Raihan] 15 Des 2026: parec untuk merekam speaker bayangan musik (Soloist) lewat soket PipeWire-Pulse host
RUN apt-get update \
    && apt-get install -y --no-install-recommends pulseaudio-utils \
    && rm -rf /var/lib/apt/lists/*

# [Raihan] Data perangkat di /app/data (volume Docker bernama relay-data, ikut pemilik 'node')
RUN mkdir -p data \
    && chown -R node:node /app

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD node -e "require('http').get('http://127.0.0.1:' + (process.env.PORT || 3000) + '/', res => process.exit(res.statusCode < 500 ? 0 : 1)).on('error', () => process.exit(1))"

CMD ["npm", "start"]
