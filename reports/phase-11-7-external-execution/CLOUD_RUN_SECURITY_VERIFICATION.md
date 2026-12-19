# Cloud Run Security Verification — Tessera UI (Phase 11.7)

**Overall Classification:** **`BLOCKED`** *(No authorized `HTTP 200` Cloud Run staging response available; no server/edge-proxy security header layer exists in the repository)*

---

## 1. Actual HTTP Serving Path Inspection

Repository-wide search (`find . -maxdepth 3` for `docker`, `nginx`, `server`, `app.yaml`, `vercel`, `netlify`, `_headers`, `health`) confirms:
- **Both portals build strictly as static Vite SPAs** (`dist/` from root `vite.config.ts` and `apps/docs/dist/` from `apps/docs/vite.config.ts`).
- **Zero backend server entrypoint or Cloud Run manifest exists** (no `server.ts`, `Dockerfile`, `nginx.conf`, `cloudbuild.yaml`, or load-balancer config).
- **`public/_headers` is copied to `dist/_headers`**, which works on Cloudflare Pages / Netlify **only** — Google Cloud Run / Google Frontend does **not** natively parse `_headers`.
- Notice environment variables show `NGINX_PORT=8080` and `GOOGLE_RUNTIME=nodejs22` inside the AI Studio preview host layer, which is platform-managed and external to this repository.

---

## 2. Fresh Live Cloud Run Probe Results (`2026-12-19T06:30Z`)

| Origin | Status (`/`) | Status (`/health.json`) | HTTP Redirect (`http://`) | Auth Gate | Evidence |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `https://ais-dev-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app` | **`302`** | **`302`** | `302 -> https://.../` | `/__cookie_check.html` (`Google Frontend`, `set-cookie: [REDACTED]`) | `evidence/cloudrun-dev-probe.json` |
| `https://ais-pre-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app` | **`404`** | **`404`** | `404` | None (`0 B` response) | `evidence/cloudrun-shared-probe.json` |
| `https://ais-dev-xnvcxilwrm7sxv4p6iaa4j-1009748908543.asia-southeast1.run.app` | **`302`** | Not probed | Not probed | `/__cookie_check.html` (`Google Frontend`, `set-cookie: [REDACTED]`) | `curl -sI` |

No authentication bypass, IAM relaxation, or public exposure was attempted.

---

## 3. Minimal Proposed Cloud Run Serving Architecture (For Maintainer Approval)

To achieve **`VERIFIED`** HTTP security headers on Cloud Run without altering app runtime code:
1. Serve `dist/` behind **Nginx** (e.g. `nginx:alpine` on port `8080` with `try_files $uri /index.html;` and `add_header` directives matching `public/_headers`) **or** **Cloud CDN / External HTTPS Load Balancer** custom response headers.
2. Ensure `/health.json` returns `200 OK` (`Content-Type: application/json; charset=utf-8`, `Cache-Control: no-store`) and `/assets/*` returns `Cache-Control: public, max-age=31536000, immutable`.
3. Re-run `node tooling/verify-cloudrun-staging.mjs --url=<authorized-origin> --strict` and verify exit code `0`.
