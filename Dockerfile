FROM node:20-alpine AS base

WORKDIR /app

RUN apk add --no-cache python3 make g++ vips-dev

COPY package*.json ./

FROM base AS deps
RUN npm ci --only=production

FROM base AS build
RUN npm ci
COPY . .

FROM node:20-alpine AS runner

ENV NODE_ENV=production

WORKDIR /app

RUN apk add --no-cache vips

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 appuser

COPY --from=deps --chown=appuser:nodejs /app/node_modules ./node_modules
COPY --from=build --chown=appuser:nodejs /app/src ./src
COPY --from=build --chown=appuser:nodejs /app/package.json ./package.json

RUN mkdir -p logs && chown appuser:nodejs logs

USER appuser

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1))"

CMD ["node", "src/server.js"]
