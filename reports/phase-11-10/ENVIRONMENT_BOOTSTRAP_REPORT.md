# Environment Bootstrap Report — Tessera UI (Phase 11.10)

**Discovery Timestamp:** `2026-12-19T07:31:09Z`  
**Raw Evidence:** `evidence/environment-discovery.txt`, `evidence/dockerhub-digests.json`

---

## 1. Capability Availability Matrix

| Capability | Status | Evidence / Output Summary | Required User Action |
| :--- | :---: | :--- | :--- |
| **Git binary** | **`VERIFIED`** (`AVAILABLE`) | `/usr/bin/git` (`git version 2.34.1`) | None |
| **Authoritative Git checkout (`.git`)** | **`BLOCKED`** (`UNAVAILABLE`) | `fatal: not a git repository` | Run from authoritative Git checkout with remote URL |
| **GitHub CLI (`gh`) & auth** | **`BLOCKED`** (`UNAVAILABLE`) | `gh: MISSING`; no `GITHUB_TOKEN`/`GH_TOKEN` | Install `gh` and run `gh auth login` |
| **Google Cloud CLI (`gcloud`) & auth** | **`BLOCKED`** (`UNAVAILABLE`) | `gcloud: MISSING`; no `GCP_*` env vars | Install `gcloud`, authenticate, supply staging project/region/service |
| **Docker / container build tools** | **`BLOCKED`** (`UNAVAILABLE`) | `docker`, `podman`, `buildah`, `skopeo`, `trivy`: all `MISSING` | Build/scan via Cloud Build or workstation with Docker + Trivy |
| **Docker Hub API (digest lookup)** | **`VERIFIED`** (`AVAILABLE`) | `HTTP 200` on `hub.docker.com/v2/...` (`dockerhub-digests.json`) | None |
| **Node.js / npm / yarn / bun / corepack** | **`VERIFIED`** (`AVAILABLE`) | Node `v22.24.0`, npm `10.9.9`, yarn `1.22.22`, bun `1.4.5`, corepack present | None |
| **`pnpm`** | **`BLOCKED`** (`UNAVAILABLE`) | `pnpm: MISSING` | Use CI runner or `corepack` online |
| **Lockfiles** | **`VERIFIED`** (`AVAILABLE`) | `bun.lock` (`163,572 B`), `pnpm-lock.yaml` (`213,346 B`); `bun install --frozen-lockfile --dry-run` passed (`15ms`) | None |
| **Local Chromium binary** | **`VERIFIED`** (`PARTIALLY AVAILABLE`) | Rev `1247` (`chrome-headless-shell`) at `/ms-playwright/...` (not on `$PATH`) | Local diagnostics only |
| **Lighthouse CLI** | **`BLOCKED`** (`UNAVAILABLE`) | `lighthouse: MISSING` | Install/run via GitHub Actions workflow (`BLK-02`) |
| **Staging URL & auth tokens** | **`BLOCKED`** (`UNAVAILABLE`) | `STAGING_URL`, `CLOUDRUN_ID_TOKEN`, `STAGING_AUTH_TOKEN` absent | Supply approved staging service details |

---

## 2. Environment Variable Names Observed (No Secret Values Printed)

`APP_URL`, `CLOUD_RUN_TIMEOUT_SECONDS`, `CONTROL_PLANE_PORT`, `DEFAULT_APP_PORT`, `GOOGLE_RUNTIME`, `NGINX_PORT`, `PLAYWRIGHT_BROWSERS_PATH`, `PLAYWRIGHT_CLI_VERSION`, `PORT`.
