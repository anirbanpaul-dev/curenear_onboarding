
# syntax=docker/dockerfile:1

# ============================================================
# Stage 1: Install dependencies and generate Prisma Client
# ============================================================
FROM node:22-bookworm-slim AS toolchain

RUN apt-get update && apt-get install -y --no-install-recommends \
    openssl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN corepack enable

WORKDIR /app

# Root workspace files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./

# Workspace package manifests
COPY packages/shared/package.json packages/shared/package.json
COPY packages/db/package.json packages/db/package.json
COPY packages/config/package.json packages/config/package.json
COPY apps/web/package.json apps/web/package.json
COPY apps/worker/package.json apps/worker/package.json

# Install dependencies
RUN pnpm install --frozen-lockfile \
    --filter @curenear/web... \
    --filter @curenear/db...

# Copy application source
COPY packages packages
COPY apps/web apps/web

# Generate Prisma Client
RUN pnpm --filter @curenear/db generate

# Verify generated Prisma engine
RUN find /app/node_modules/.pnpm \
    -name "libquery_engine-debian-openssl-3.0.x.so.node" \
    -print


# ============================================================
# Stage 2: Build Next.js application
# ============================================================
FROM toolchain AS build

ENV NEXT_TELEMETRY_DISABLED=1 \
    NEXT_OUTPUT_STANDALONE=1

RUN pnpm --filter @curenear/web build

# IMPORTANT:
# Copy Prisma's generated client and native query engine
# into the Next.js standalone output.
#
# The source directory is discovered dynamically so that
# pnpm package-version changes do not break this Dockerfile.

RUN set -eux; \
    PRISMA_DIR="$(find /app/node_modules/.pnpm \
        -type d -path '*/node_modules/.prisma' -print -quit)"; \
    test -n "$PRISMA_DIR"; \
    ENGINE="$(find "$PRISMA_DIR" \
        -name 'libquery_engine-debian-openssl-3.0.x.so.node' \
        -print -quit)"; \
    test -n "$ENGINE"; \
    TARGET_DIR="/app/apps/web/.next/standalone${PRISMA_DIR#/app}"; \
    mkdir -p "$TARGET_DIR"; \
    cp -a "$PRISMA_DIR/." "$TARGET_DIR/"; \
    test -f "$TARGET_DIR/client/libquery_engine-debian-openssl-3.0.x.so.node"; \
    echo "Prisma Client and query engine copied into standalone output."


# ============================================================
# Stage 3: Production runtime
# ============================================================
FROM node:22-bookworm-slim AS web

RUN apt-get update && apt-get install -y --no-install-recommends \
    openssl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=5000 \
    HOSTNAME=0.0.0.0

# Next.js standalone runtime, now including Prisma Client engine
COPY --from=build --chown=node:node \
    /app/apps/web/.next/standalone ./

# Next.js static assets
COPY --from=build --chown=node:node \
    /app/apps/web/.next/static ./apps/web/.next/static

# Public assets
COPY --from=build --chown=node:node \
    /app/apps/web/public ./apps/web/public

USER node

EXPOSE 5000

# Application health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:5000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "apps/web/server.js"]

