FROM node:22-bookworm-slim

# mongod (bundled for the demo database) needs libcurl and openssl at runtime
RUN apt-get update \
  && apt-get install -y --no-install-recommends libcurl4 openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

ENV NODE_ENV=production
ENV PORT=5009
EXPOSE 5009

CMD ["node", "src/embedded-start.js"]
