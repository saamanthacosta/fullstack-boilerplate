# Production image: Node API server (Hono + Prisma) serving the built dist/.
FROM node:24-bookworm-slim AS build
WORKDIR /app
# better-sqlite3 falls back to node-gyp on some platforms; install build tooling.
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
COPY prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8787
ENV DATABASE_URL=file:./server/dev.db
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/prisma.config.ts ./prisma.config.ts
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/server ./server
COPY --from=build /app/src/lib/api ./src/lib/api
COPY --from=build /app/tsconfig.server.json ./tsconfig.server.json
EXPOSE 8787
CMD ["sh", "-c", "npx prisma migrate deploy && npx tsx server/index.ts"]
