# syntax=docker/dockerfile:1

# Pinned multi-arch manifest digests verified from Docker Hub API on 2026-12-19T07:31:19Z
# Source evidence: reports/phase-11-10/evidence/dockerhub-digests.json
FROM oven/bun:1.4.5-alpine@sha256:da816670775f4c2b4e990b6b1847cf5540dcdc721a42033dd331ce7a88ba6a3b AS bun-bin

FROM node:22-alpine@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400 AS build
WORKDIR /app

# Provide exact pinned Bun binary alongside Node 22 for frozen-lockfile monorepo install
COPY --from=bun-bin /usr/local/bin/bun /usr/local/bin/bun

# Copy workspace manifests & lockfile first for reproducible dependency layer
COPY package.json bun.lock .npmrc turbo.json ./
COPY apps ./apps
COPY packages ./packages
COPY examples ./examples
COPY registry ./registry
COPY tooling ./tooling
COPY tsconfig*.json vite.config.ts index.html ./
COPY public ./public
COPY src ./src

# Reproducible install strictly matching committed bun.lock (no lockfile drift or secrets)
RUN bun install --frozen-lockfile --ignore-scripts

# Build all workspace packages & docs portal static output (dist/)
RUN npm run build:all && npm run build

# Non-root unprivileged Nginx runtime (UID/GID 101, listens on port 8080)
FROM nginxinc/nginx-unprivileged:1.27-alpine@sha256:65e3e85dbaed8ba248841d9d58a899b6197106c23cb0ff1a132b7bfe0547e4c0 AS runtime

# Remove default server config and replace with hardened Tessera UI config
COPY --chown=101:101 nginx.conf /etc/nginx/conf.d/default.conf
COPY --chown=101:101 --from=build /app/dist /usr/share/nginx/html

# Explicit non-root runtime user (matches nginxinc/nginx-unprivileged default)
USER 101
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/health.json >/dev/null 2>&1 || exit 1
