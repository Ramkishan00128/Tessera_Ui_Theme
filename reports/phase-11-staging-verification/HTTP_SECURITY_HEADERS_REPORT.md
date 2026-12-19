# HTTP Security Headers Report — Tessera UI (Phase 11.5)

**Overall Classification:** **`BLOCKED`** *(Actual Cloud Run application response headers are inaccessible behind the Dev `HTTP/2 302` auth gate and Shared `HTTP/2 404`; local Vite dev server omits production `_headers` directives)*

---

## 1. Observed Live Headers vs Intended Configuration

| Header | Intended Policy (`/public/_headers`) | Observed Cloud Run Dev (`302` Auth Proxy) | Observed Cloud Run Shared (`404`) | Observed Local Dev (`localhost:3000`) | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **HTTPS** | TLS enforced | `HTTP/2` over TLS (`Google Frontend`) | `HTTP/2` over TLS | HTTP (`localhost`) | **`PARTIALLY VERIFIED`** |
| **Content-Security-Policy** | `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'` | Google Frontend emits `frame-ancestors 'self' https://aistudio.google.com ...` only on `302` | Absent | Absent (`<meta>` CSP is build-only in `vite.config.ts`) | **`BLOCKED`** *(Live Origin)* |
| **Strict-Transport-Security** | `max-age=31536000; includeSubDomains` | Not observed | Not observed | Absent | **`BLOCKED`** |
| **X-Content-Type-Options** | `nosniff` | Not observed | Not observed | Absent | **`BLOCKED`** |
| **Referrer-Policy** | `strict-origin-when-cross-origin` | Not observed (`<meta name="referrer">` present in `dist/index.html`) | Not observed | Present in HTML `<meta>` only | **`BLOCKED`** *(HTTP header)* |
| **Permissions-Policy** | `camera=(), microphone=(), geolocation=(), payment=()` | Not observed | Not observed | Absent | **`BLOCKED`** |
| **X-Frame-Options** | `SAMEORIGIN` *(note: conflicts if embedded in AI Studio iframe)* | Not observed (`Google Frontend` uses `frame-ancestors`) | Not observed | Absent | **`BLOCKED`** |
| **Cache-Control** | `/assets/*`: `public, max-age=31536000, immutable`; `/health.json`: `no-store` | Not observed | Not observed | `no-cache` | **`BLOCKED`** |
| **CORS (`Access-Control-*`)** | Same-origin static assets (no wildcard CORS) | Not emitted | Not emitted | `Vary: Origin` (Vite dev) | **`PARTIALLY VERIFIED`** |

---

## 2. Static Artifact Checks (`VERIFIED` in `dist/` & `apps/docs/dist/`)

- `dist/index.html:6,34` and `apps/docs/dist/index.html:6,21` inject build-time `<meta http-equiv="Content-Security-Policy" ...>` (`script-src 'self'`, `object-src 'none'`) and `<meta name="referrer" content="strict-origin-when-cross-origin" />`.
- `dist/_headers` exists (copied from `public/_headers`), **but** HTML `<meta>` CSP cannot enforce `frame-ancestors`, `X-Content-Type-Options`, `Strict-Transport-Security`, or `Cache-Control` — those **must** be sent as HTTP response headers by the hosting proxy or server.
- Note for iframe-hosted previews (e.g., AI Studio preview): setting `X-Frame-Options: SAMEORIGIN` or `frame-ancestors 'self'` in `/public/_headers` will intentionally block cross-origin iframe embedding unless explicitly scoped to authorized parent origins (currently Google Frontend injects `frame-ancestors` on the Cloud Run auth layer).

---

## 3. Remediation / Operator Guidance

1. Do **not** assume `dist/_headers` takes effect on Cloud Run; configure equivalent HTTP response headers in the serving Nginx/Express/Cloud Run load-balancer layer (omitting `X-Frame-Options: SAMEORIGIN` only if authorized iframe embedding is intended).
2. Re-verify live HTTP headers with an authenticated `curl` or browser DevTools Network inspection on `/` (`200 OK`), `/health.json`, and `/assets/index-*.js` after staging deployment.
