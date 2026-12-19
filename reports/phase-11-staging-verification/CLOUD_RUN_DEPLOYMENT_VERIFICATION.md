# Cloud Run Deployment Verification — Tessera UI (Phase 11.5)

**Overall Classification:** **`BLOCKED`** *(Development Cloud Run origin is gated behind unauthenticated `HTTP/2 302` auth redirect; Shared Preview Cloud Run origin returns `HTTP/2 404`; live app health and application functionality on Cloud Run cannot be verified from this sandbox)*

---

## 1. Approved Origins Tested (New Phase 11.5 Live Probes)

All probes used `curl -sI` without attempting any authentication bypass (`reports/phase-11-staging-verification/evidence/environment-and-cloudrun-probe.log`, `2026-12-18T08:58:54Z`):

| Endpoint | Target URL | HTTP Status & Observed Response | Classification |
| :--- | :--- | :--- | :--- |
| **Development App Origin** | `https://ais-dev-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app/` | `HTTP/2 302` redirect to `/__cookie_check.html?return_url=...`; sets `__SECURE-aistudio_auth_flow_may_set_cookies` (`Google Frontend`) | **`BLOCKED`** *(Auth Gate)* |
| **Shared Preview Origin** | `https://ais-pre-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app/` | **`HTTP/2 404`** (`server: Google Frontend`, `content-type: text/html; charset=UTF-8`) | **`FAILED` / `NOT DEPLOYED`** |
| **Shared Preview `/health.json`** | `https://ais-pre-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app/health.json` | **`HTTP/2 404`** (`server: Google Frontend`) | **`FAILED` / `BLOCKED`** |
| **Legacy URL (`DEPLOYMENT_READINESS_REPORT.md`)** | `https://ais-dev-xnvcxilwrm7sxv4p6iaa4j-1009748908543.asia-southeast1.run.app/` | `HTTP/2 302` redirect to `/__cookie_check.html?return_url=...` | **`BLOCKED`** *(Auth Gate)* |
| **Local Workspace Dev Server** | `http://localhost:3000/` & `http://localhost:3000/health.json` | `HTTP/1.1 200 OK`; `/health.json` returns `{"status":"ok","service":"tessera-ui-docs","version":"0.1.0"}` | **`VERIFIED`** *(Local Dev Only)* |

---

## 2. Deployment & Health Distinctions

1. **Auth Requirement & Redirect Behavior:** Both `ais-dev-*` Cloud Run URLs enforce Google Cloud Run / AI Studio cookie authentication (`HTTP/2 302 -> /__cookie_check.html`). No unauthenticated access is permitted, and no bypass was attempted.
2. **Shared Preview Endpoint (`404`):** The Shared App URL (`ais-pre-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app`) currently returns `HTTP/2 404`, indicating no published shared snapshot is currently serving at that endpoint.
3. **`/health.json` vs Application Health:** Locally, `public/health.json` is emitted into `dist/health.json` and served on port 3000 (`{"status":"ok","service":"tessera-ui-docs","version":"0.1.0"}`). On Cloud Run, `/health.json` could not be reached cleanly (302 on dev, 404 on shared). Even when `/health.json` returns `200`, it only verifies static file serving—not React hydration, lazy chunk loading, or Playground/Theme Studio functionality.
4. **`_headers` Runtime Gap:** Google Cloud Run does **not** natively parse `/public/_headers` (Cloudflare Pages / Netlify format). Dedicated server/reverse-proxy header middleware is required to emit production HTTP security headers at the Cloud Run origin.

---

## 3. Authorized Operator Verification Procedure

1. Sign in via an authorized browser session (`ais-dev-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app`) or deploy the built `dist/` bundle behind an authorized Cloud Run/CDN staging service with custom security headers configured.
2. Verify HTTPS response (`200 OK` after auth), confirm `/health.json` returns `200` with `Cache-Control: no-store`, inspect DevTools Network headers on `/` and `/assets/*`, and run `PHASE_11_BROWSER_VERIFICATION_CHECKLIST.md` end-to-end.
