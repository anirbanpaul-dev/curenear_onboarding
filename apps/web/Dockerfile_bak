
# syntax=docker/dockerfile:1

FROM node:22-bookworm-slim AS toolchain

RUN apt-get update && apt-get install -y --no-install-recommends \
    openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN corepack enable

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./

COPY packages/shared/package.json packages/shared/package.json
COPY packages/db/package.json packages/db/package.json
COPY packages/config/package.json packages/config/package.json
COPY apps/web/package.json apps/web/package.json
COPY apps/worker/package.json apps/worker/package.json

RUN pnpm install --frozen-lockfile \
    --filter @curenear/web... \
    --filter @curenear/db...

COPY packages packages
COPY apps/web apps/web

# Generate Prisma Client
RUN pnpm --filter @curenear/db generate

# Verify Prisma generated client location
RUN find /app -type d -name .prisma -print

FROM toolchain AS build

ENV NEXT_TELEMETRY_DISABLED=1 \
    NEXT_OUTPUT_STANDALONE=1

RUN pnpm --filter @curenear/web build

FROM node:22-bookworm-slim AS web

RUN apt-get update && apt-get install -y --no-install-recommends \
    openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=5000 \
    HOSTNAME=0.0.0.0

COPY --from=build --chown=node:node \
    /app/apps/web/.next/standalone ./

COPY --from=build --chown=node:node \
    /app/apps/web/.next/static ./apps/web/.next/static

COPY --from=build --chown=node:node \
    /app/apps/web/public ./apps/web/public

USER node

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:5000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "apps/web/server.js"]

