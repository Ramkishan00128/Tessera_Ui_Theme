# Cloud Run External Verification — Tessera UI (Phase 11.6 Follow-Up)

**Related Phase 11.5 Reports:** `CLOUD_RUN_DEPLOYMENT_VERIFICATION.md`, `HTTP_SECURITY_HEADERS_REPORT.md`  
**Related Phase 11.6 Reports:** `reports/phase-11-external-verification/CLOUD_RUN_EXTERNAL_VERIFICATION.md`, `reports/phase-11-external-verification/HTTP_SECURITY_HEADERS_RESULTS.md`  
**Overall Classification:** **`BLOCKED`** *(Development origin gated by `HTTP 302` auth flow; Shared Preview origin returns `HTTP 404`)*

---

## 1. Fresh Live Probe Summary (`2026-12-18T09:25:07Z`)

Executed via `node tooling/verify-cloudrun-staging.mjs` against both authorized origins without bypassing authentication:

| Origin | Root (`/`) | Health (`/health.json`) | HTTP (`http://`) | Classification | Evidence |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `https://ais-dev-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app` | `302 -> /__cookie_check.html` | `302 -> /__cookie_check.html` | `302 -> https://.../` | **`BLOCKED_AUTH`** | `reports/phase-11-external-verification/evidence/cloudrun-dev-probe.json` |
| `https://ais-pre-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app` | `404` (`0 B`) | `404` (`0 B`) | `404` (`0 B`) | **`FAILED_NOT_FOUND`** | `reports/phase-11-external-verification/evidence/cloudrun-shared-probe.json` |

---

## 2. Architecture & Security-Header Findings

1. **Static SPA Only (`vite.config.ts`, `apps/docs/vite.config.ts`):** No Express, Nginx, Dockerfile, or Cloud Run service manifest exists in the repository; `npm run build` outputs static assets into `dist/`.
2. **`/public/_headers` Gap on Cloud Run:** `dist/_headers` is emitted for Netlify/Cloudflare Pages compatibility, but Google Cloud Run / Google Frontend does not interpret `_headers`. Actual response headers observed on Cloud Run (`302` auth proxy) emitted only Google Frontend's `frame-ancestors` CSP header; `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and asset `Cache-Control` remain **`BLOCKED`** / unverified against an actual `200 OK` app response.
3. **Auth Token Readiness:** `.github/workflows/phase-11-browser-verification.yml` and `.github/workflows/phase-11-lighthouse.yml` support optional GCP Workload Identity Federation (`CLOUDRUN_ID_TOKEN` / `STAGING_AUTH_TOKEN`), masked via `::add-mask::`, when authorized CI variables are configured.

See `reports/phase-11-external-verification/CLOUD_RUN_EXTERNAL_VERIFICATION.md` and `HTTP_SECURITY_HEADERS_RESULTS.md` for full probe details and remediation proposals.
