FROM node:22-alpine AS base
WORKDIR /app

FROM base AS deps
# .npmrc sets legacy-peer-deps. The lockfile was written with that flag, so
# npm ci fails with missing peer entries when this file is not present.
COPY package.json package-lock.json* .npmrc ./
# Fail the image build if the lockfile does not match package.json.
RUN npm ci

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# media holds runtime uploads (mounted as a volume in production) and public
# holds static assets; ensure both dirs exist so the runner stage copies never
# hard-fail when the repo doesn't ship them.
RUN mkdir -p media public
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/media ./media

# Dokploy terminal runs `npm run sync-content` inside this container.
# Next.js standalone only ships a minimal runtime, so we also copy:
# - full node_modules (includes `tsx`)
# - source + Payload config the sync/seed scripts import
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/tsconfig.json ./tsconfig.json
COPY --from=builder /app/payload.config.ts ./payload.config.ts
COPY --from=builder /app/src ./src

RUN chown -R nextjs:nodejs /app/node_modules /app/media /app/src

USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

CMD ["node", "server.js"]
