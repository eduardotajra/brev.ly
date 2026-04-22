# ---- Build stage ----
FROM node:20-alpine AS builder

WORKDIR /app

# Copia manifests e instala deps (cache-friendly)
COPY package*.json ./
RUN npm ci

# Copia código e builda
COPY . .
RUN npm run build

# Remove devDependencies após build
RUN npm prune --omit=dev

# ---- Runtime stage ----
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Usuário não-root por segurança
RUN addgroup -S app && adduser -S app -G app

# Copia apenas o necessário
COPY --from=builder --chown=app:app /app/node_modules ./node_modules
COPY --from=builder --chown=app:app /app/dist ./dist
COPY --from=builder --chown=app:app /app/package.json ./package.json
COPY --from=builder --chown=app:app /app/src/db/migrations ./src/db/migrations

USER app

EXPOSE 3333

CMD ["node", "dist/server.js"]
