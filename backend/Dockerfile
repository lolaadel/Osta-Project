FROM node:22-bookworm-slim

# mongod (bundled for the demo database) needs libcurl and openssl at runtime
RUN apt-get update \
  && apt-get install -y --no-install-recommends libcurl4 openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

# Pre-download the mongod binary at build time so the container does not
# fetch ~150 MB on every cold start.
ENV MONGOMS_DOWNLOAD_DIR=/opt/mongo-binaries
ENV MONGOMS_VERSION=7.0.14
RUN mkdir -p /opt/mongo-binaries \
  && node -e "const { MongoMemoryServer } = require('mongodb-memory-server'); MongoMemoryServer.create().then((m) => m.stop()).then(() => process.exit(0))" \
  && ls -la /opt/mongo-binaries

COPY . .

ENV NODE_ENV=production
ENV PORT=5009
EXPOSE 5009

CMD ["node", "src/embedded-start.js"]
