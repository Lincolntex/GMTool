# ---------------------------------------------------------------------------
# Build stage: install all dependencies and compile the React client.
# ---------------------------------------------------------------------------
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---------------------------------------------------------------------------
# Runtime stage: server + built client, production dependencies only.
# ---------------------------------------------------------------------------
FROM node:22-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    PORT=3001

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# The server runs from TypeScript sources via tsx, so it ships alongside the
# shared modules it imports and the client build it serves.
COPY --from=build /app/tsconfig.json ./
COPY --from=build /app/server ./server
COPY --from=build /app/src ./src
COPY --from=build /app/dist/client ./dist/client

# Uploaded backgrounds and character images are written here at runtime.
RUN mkdir -p /app/uploads && chown -R node:node /app/uploads

USER node

EXPOSE 3001
VOLUME ["/app/uploads"]

# /api/health returns 503 until the separate PostgreSQL database is reachable.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget --quiet --tries=1 --spider "http://127.0.0.1:${PORT}/api/health" || exit 1

CMD ["npm", "start"]
