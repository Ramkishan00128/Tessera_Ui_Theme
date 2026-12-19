# Container Security Hardening Report — Tessera UI (Phase 11.10)

**Static Container Hardening:** **`VERIFIED`** *(`Dockerfile`, `nginx.conf`, `.dockerignore` created and statically validated — `evidence/container-static-validation.json`)*  
**Live Docker Image Build & Vulnerability Scan:** **`BLOCKED`** *(`docker`, `podman`, `buildah`, `skopeo`, and `trivy` are absent locally)*

---

## 1. Verified Immutable Base Image Digests (`evidence/dockerhub-digests.json`)

Queried live from Docker Hub Registry v2 API at `2026-12-19T07:31:19Z` (zero fabricated digests):

| Image | Multi-Arch Manifest Digest | `linux/amd64` Digest | Role |
| :--- | :--- | :--- | :--- |
| `oven/bun:1.4.5-alpine` | `sha256:da816670775f4c2b4e990b6b1847cf5540dcdc721a42033dd331ce7a88ba6a3b` | `sha256:0a00c7befef11ec66adbc46655c64274108124546e32b5be8e571270d8c8ba31` | Exact pinned Bun `1.4.5` binary source |
| `node:22-alpine` | `sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400` | `sha256:b68355f52e69a1401b0dfa53f8655f4fe906cf92729e6a5a4b25966de109c975` | Build stage (`engines.node >= 22.0.0`) |
| `nginxinc/nginx-unprivileged:1.27-alpine` | `sha256:65e3e85dbaed8ba248841d9d58a899b6197106c23cb0ff1a132b7bfe0547e4c0` | `sha256:28d91bdce70ad09025ea901458fdd149259d8e05982ade79d4ef2c0d9470eb48` | Non-root runtime (`USER 101`, port `8080`) |

---

## 2. Hardening Controls Implemented

1. **Files Created:** `/Dockerfile`, `/nginx.conf`, `/.dockerignore`.
2. **Non-root unprivileged runtime:** `nginxinc/nginx-unprivileged:1.27-alpine` with explicit `USER 101`, `COPY --chown=101:101`, unprivileged port `8080`, and `HEALTHCHECK` against `http://127.0.0.1:8080/health.json`.
3. **Frozen lockfile reproducibility:** Uses committed `bun.lock` (`bun install --frozen-lockfile --ignore-scripts`). Confirmed locally via `bun install --frozen-lockfile --dry-run` (`15ms`). *(Note: first live Docker build should verify whether any package requires lifecycle scripts under `--ignore-scripts`.)*
4. **Full monorepo build context:** Copies `package.json`, `bun.lock`, `.npmrc`, `turbo.json`, `apps`, `packages`, `examples`, `registry`, `tooling`, `tsconfig*.json`, `vite.config.ts`, `index.html`, `public`, and `src`. Static check confirmed `missingCopySources: []`.
5. **Tight `.dockerignore`:** Excludes `.git`, `node_modules`, `.turbo`, caches, `dist`, `coverage`, `tests`, `reports`, logs, `*.tgz`, `.env`, `.env.*`, `*.pem`, `*.key`, `*.crt`, `*credentials*.json`, `*service-account*.json`, while preserving `!.env.example`.
6. **Zero runtime dev dependencies / secrets:** Runtime stage copies only static `dist/` output and `nginx.conf`.

---

## 3. Blocked Container Operations

- `docker build` (cannot execute — no Docker daemon/CLI).
- Container vulnerability scan (`trivy` / Artifact Registry scanning — execute in Cloud Build or maintainer workstation prior to deploy).
