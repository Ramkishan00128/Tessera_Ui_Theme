# Staging Readiness Report — Tessera UI (Phase 11.7)

**Probe Timestamp:** `2026-12-19T06:30:11Z` – `2026-12-19T06:30:23Z`  
**Probe Tool:** `node tooling/verify-cloudrun-staging.mjs` + `getent hosts` + `openssl s_client` + `curl -sI`  
**Overall Staging Status:** **`BLOCKED`** *(No authorized `HTTP 200` Cloud Run staging origin is currently reachable)*

---

## 1. Environment & Access Baseline

| Capability | Status | Observed Details |
| :--- | :--- | :--- |
| Git repository (`.git`) | **Missing** | `fatal: not a git repository` — no commit SHA, remote URL, or push capability |
| GitHub CLI (`gh`) | **Missing** | Cannot dispatch GitHub Actions workflows from this container |
| Google Cloud CLI (`gcloud`) | **Missing** | Cannot inspect Cloud Run revisions, IAM policies, or mint `id_token` |
| Auth env vars (`STAGING_URL`, `CLOUDRUN_ID_TOKEN`, `STAGING_AUTH_TOKEN`, `GCP_*`) | **Not Set** | Only runtime env names `APP_URL`, `CLOUD_RUN_TIMEOUT_SECONDS`, `CONTROL_PLANE_PORT`, `DEFAULT_APP_PORT`, `GOOGLE_RUNTIME`, `NGINX_PORT`, `PLAYWRIGHT_BROWSERS_PATH`, `PLAYWRIGHT_CLI_VERSION`, `PORT` exist (values not printed) |
| Node / npm / yarn / bun / corepack | **Present** | Node `v22.24.0`, npm `10.9.9`, yarn `1.22.22`, bun `1.4.5`, corepack present |
| `pnpm` | **Missing** | Not installed locally |
| Pre-installed Chromium | **Present (Rev `1247`)** | `/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell` (`Google Chrome for Testing 155.0.8059.12`); Playwright `1.66.1` defaults to rev `1260` |
| `lighthouse` CLI | **Missing** | `npx --no-install lighthouse --version` exited `1` (`lighthouse@13.9.1` on npm registry) |

---

## 2. Authoritative Cloud Run Origins Readiness Check

| Check Item | Dev Origin (`ais-dev-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app`) | Shared Origin (`ais-pre-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app`) | Legacy Origin (`ais-dev-xnvcxilwrm7sxv4p6iaa4j-1009748908543.asia-southeast1.run.app`) |
| :--- | :--- | :--- | :--- |
| 1. DNS Resolution | **PASS** (IPv6 `2600:1900:*` / `2600:1901:*` Cloud Run endpoints) | **PASS** (IPv6 `2600:1900:*` / `2600:1901:*` Cloud Run endpoints) | Reachable via HTTPS proxy |
| 2. HTTPS Connection | **PASS** (`HTTP/2` over TLS) | **PASS** (`HTTP/2` over TLS) | **PASS** (`HTTP/2` over TLS) |
| 3. TLS Certificate | **PASS** (`CN=*.a.run.app`, Google Trust Services `WR2`, valid `Nov 30 2026 – Feb 22 2027`) | **PASS** (`CN=*.a.run.app`, Google Trust Services `WR2`, valid `Nov 30 2026 – Feb 22 2027`) | Not re-inspected via `openssl` |
| 4. Entry Route (`/`) | **`HTTP/2 302`** -> `/__cookie_check.html` | **`HTTP/2 404`** (`content-length: 0`) | **`HTTP/2 302`** -> `/__cookie_check.html` |
| 5. Expected Status (`200`) | **BLOCKED (`302` auth gate)** | **FAILED (`404`)** | **BLOCKED (`302` auth gate)** |
| 6. Content-Type | `text/html` (Google auth redirect) | `text/html; charset=UTF-8` (404 body) | `text/html` (Google auth redirect) |
| 7. Application Identity | **Not verifiable** (blocked by auth gate) | **Not verifiable** (404) | **Not verifiable** (blocked by auth gate) |
| 8. Deployment Revision | **Not verifiable** (`gcloud` unavailable) | **Not verifiable** (`gcloud` unavailable) | **Not verifiable** |
| 9. Health Endpoint (`/health.json`) | **`HTTP/2 302`** -> `/__cookie_check.html` | **`HTTP/2 404`** | Not probed |
| 10. Static Assets (`/assets/*`) | **Not reachable** | **Not reachable** | **Not reachable** |
| **Machine-Readable Result** | `evidence/cloudrun-dev-probe.json` (`BLOCKED_AUTH`) | `evidence/cloudrun-shared-probe.json` (`FAILED_NOT_FOUND`) | `curl -sI` redacted output |

### Local Reference Comparison (NOT Staging)
- `http://localhost:3000/` returned `HTTP/1.1 200 OK` (`Vary: Origin`, `Cache-Control: no-cache`, Vite dev server).
- `http://localhost:3000/health.json` returned `{"status":"ok","service":"tessera-ui-docs","version":"0.1.0"}`.
- Localhost `200 OK` verifies the local Vite dev server only — it is **never** substituted for Cloud Run staging readiness.

---

## 3. Required Operator Actions to Enable Staging

1. **Publish / Deploy Staging Revision:** Deploy built `dist/` (with `index.html`, `assets/*`, `health.json`) to an authorized Cloud Run staging service behind a server/edge proxy that emits production HTTP security headers (see `CLOUD_RUN_SECURITY_VERIFICATION.md`).
2. **Configure Authorized CI Access:** If the Cloud Run staging service requires IAM authentication, configure GitHub Actions repository variables `GCP_WORKLOAD_IDENTITY_PROVIDER` and `GCP_SERVICE_ACCOUNT` (Workload Identity Federation, no static keys) with `roles/run.invoker` granted on the staging service only.
3. **Verify Readiness:** Run `node tooling/verify-cloudrun-staging.mjs --url=<authorized-staging-url> --strict` and confirm exit code `0` (`classification: "VERIFIED"`).
