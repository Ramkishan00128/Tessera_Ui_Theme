# Deployment Readiness Report — Tessera UI

**Deployment Artifacts:** `dist/index.html`, `dist/assets/*`, `dist/_headers`, `dist/health.json`, `apps/docs/dist/`

---

## 1. Local Production Build Readiness (**Verified**)

- **Static Asset & Chunk Output:** `dist/index.html` (`2.60 KB` raw / `0.97 KB` gzip) loads `8` initial JS chunks (`685,713 B` raw / `200,685 B` gzip) + `1` CSS stylesheet (`198,485 B` raw / `29,406 B` gzip), keeping `22` secondary route/JSON/animation chunks deferred on demand.
- **Health Check Readiness Payload:** `/public/health.json` emits `dist/health.json` (`{"status":"ok","service":"tessera-ui-docs","version":"0.1.0"}`).
- **CSP & Referrer Hardening:**
  - `dist/index.html` & `apps/docs/dist/index.html` inject build-only `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'">` and `<meta name="referrer" content="strict-origin-when-cross-origin" />`.
  - `/public/_headers` copies cleanly to `dist/_headers` with HTTP `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, and immutable `/assets/*` caching rules.

---

## 2. Live Deployment Environment Distinction (**Partially verified**)

- **Observed Live URL:** `https://ais-dev-xnvcxilwrm7sxv4p6iaa4j-1009748908543.asia-southeast1.run.app`
  - Sandbox proxy probe confirmed reachability (`HTTP/1.1 200 Connection established`).
  - **Honest Gap:** The existing live Cloud Run endpoint reflects an earlier build snapshot and does NOT automatically pick up Phase 11 local `dist/` edits (`dist/_headers`, `dist/health.json`, split chunks, CSP meta) until redeployed. Furthermore, Node/Cloud Run static serving platforms that do not natively parse Netlify/Cloudflare `_headers` files require equivalent edge/reverse-proxy header injection (`frame-ancestors 'self'`, `HSTS`, `X-Content-Type-Options`).
