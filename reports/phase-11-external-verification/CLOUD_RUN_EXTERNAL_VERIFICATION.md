# Cloud Run External Verification — Tessera UI (Phase 11.6)

**Workstream:** `BLK-03` — Cloud Run Staging & Header Verification  
**Overall Classification:** **`BLOCKED`** *(Authorized Dev Cloud Run origin enforces an unauthenticated `HTTP/2 302` auth flow; Shared Preview origin returns `HTTP/2 404`; live application health and runtime HTTP headers cannot be verified without an authorized `200 OK` deployment)*

---

## 1. Automated Probe Tool (`tooling/verify-cloudrun-staging.mjs`)

Created `tooling/verify-cloudrun-staging.mjs` to inspect any authorized Cloud Run or staging origin (`https://` required unless `--allow-http-localhost` is explicitly supplied; refuses silent localhost fallback):
- Fetches `/` and `/health.json` with `redirect: 'manual'` and optional `CLOUDRUN_ID_TOKEN` / `STAGING_AUTH_TOKEN` Bearer header.
- Redacts sensitive cookies/auth headers (`set-cookie`, `cookie`, `authorization`, `proxy-authorization`, `www-authenticate`) and strips redirect query strings.
- Probes HTTP -> HTTPS redirect (`http://<host>/`) and discovers + fetches the first hashed `/assets/*.js|css` bundle on `200 OK`.
- Classifies outcomes explicitly into `BLOCKED_AUTH`, `FAILED_NOT_FOUND`, `FAILED`, `PARTIALLY_VERIFIED`, or `VERIFIED`.

---

## 2. Live Probe Results (`2026-12-18T09:25:07Z`–`09:25:08Z`)

| Origin | Root (`/`) | `/health.json` | HTTP (`http://`) | `/assets/*` | Classification | Evidence File |
| :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| **Development App** (`https://ais-dev-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app`) | `302 -> /__cookie_check.html` | `302 -> /__cookie_check.html` | `302 -> https://.../` | Not reached | **`BLOCKED_AUTH`** | `evidence/cloudrun-dev-probe.json` |
| **Shared Preview** (`https://ais-pre-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app`) | `404` (`0 B`) | `404` (`0 B`) | `404` | Not reached | **`FAILED_NOT_FOUND`** | `evidence/cloudrun-shared-probe.json` |
| **No-URL Guard Check** | — | — | — | — | **`BLOCKED`** *(exits `1`, zero fallback)* | Tested live (`STAGING_URL=""`) |

---

## 3. Hosting Architecture & Runtime `_headers` Gap

Inspection of `package.json`, `vite.config.ts`, `apps/docs/vite.config.ts`, and `/public/_headers` confirms:
1. **No Server Entrypoint or Container Manifest Exists:** Both portals build strictly as static Vite SPAs into `dist/` and `apps/docs/dist/`. There is no `server.ts`, `nginx.conf`, `Dockerfile`, or `cloudbuild.yaml`.
2. **`/public/_headers` Ignored by Cloud Run:** `vite build` copies `public/_headers` and `public/health.json` to `dist/`, **but** Google Cloud Run / Google Frontend does not read Netlify/Cloudflare `_headers` files.
3. **Production Deployment Requirement Before Release:** Deploy the static `dist/` bundle behind an edge CDN (Cloud CDN / Cloudflare / Netlify) or a hardened static container (e.g., Nginx or Express with SPA fallback) configured to emit the HTTP security headers and `/assets/*` / `/health.json` `Cache-Control` policies verified in `HTTP_SECURITY_HEADERS_RESULTS.md`.
4. **Private Cloud Run CI Auth:** `.github/workflows/phase-11-browser-verification.yml` and `.github/workflows/phase-11-lighthouse.yml` accept GCP Workload Identity Federation variables (`GCP_WORKLOAD_IDENTITY_PROVIDER`, `GCP_SERVICE_ACCOUNT`) to mint an OIDC `id_token` (`--no-include-email`, `::add-mask::`) when probing authenticated Cloud Run services.
