# HTTP Security Headers Results — Tessera UI (Phase 11.6)

**Source Probes:** `evidence/cloudrun-dev-probe.json`, `evidence/cloudrun-shared-probe.json`, `public/_headers`, `vite.config.ts`, `apps/docs/vite.config.ts`  
**Overall Classification:** **`BLOCKED`** *(Application `200 OK` responses remain inaccessible on Cloud Run; only the `302` auth-proxy response and build-time `<meta>` tags could be inspected)*

---

## 1. Header Matrix: Intended Policy vs Live Cloud Run Observations

| Security Header / Attribute | Intended Policy (`public/_headers`) | Cloud Run Dev (`302` Auth Proxy) | Cloud Run Shared (`404`) | Build Output (`dist/index.html`) | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TLS / HTTPS** | HTTPS enforced; HTTP redirects to HTTPS | `HTTP/2` TLS (`http://` -> `302` HTTPS) | `HTTP/2` TLS (`http://` -> `404`) | N/A | **`PARTIALLY VERIFIED`** |
| **Content-Security-Policy** | `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'` | Auth proxy emits `frame-ancestors 'self' https://aistudio.google.com ...` only | Absent (`null`) | Build-time `<meta http-equiv="Content-Security-Policy" ...>` present (`script-src 'self'`, `object-src 'none'`) | **`BLOCKED`** *(HTTP header unverified on app `200`)* |
| **Strict-Transport-Security** | `max-age=31536000; includeSubDomains` | Absent (`null`) | Absent (`null`) | Cannot be set via `<meta>` | **`BLOCKED`** |
| **X-Content-Type-Options** | `nosniff` | Absent (`null`) | Absent (`null`) | Cannot be set via `<meta>` | **`BLOCKED`** |
| **Referrer-Policy** | `strict-origin-when-cross-origin` | Absent (`null`) | Absent (`null`) | `<meta name="referrer" content="strict-origin-when-cross-origin" />` present | **`BLOCKED`** *(HTTP header)* |
| **Permissions-Policy** | `camera=(), microphone=(), geolocation=(), payment=()` | Absent (`null`) | Absent (`null`) | Cannot be set via `<meta>` | **`BLOCKED`** |
| **X-Frame-Options / Frame Control** | `SAMEORIGIN` *(note: conflicts if intentional cross-origin AI Studio iframe embedding is required)* | Google Frontend uses `frame-ancestors` allowlist | Absent | `frame-ancestors` ignored in `<meta>` CSP per spec | **`BLOCKED`** |
| **Cache-Control (`/assets/*`)** | `public, max-age=31536000, immutable` | Not reached | Not reached | N/A | **`BLOCKED`** |
| **Cache-Control (`/health.json`)** | `no-store` | `302` redirect | `404` | `dist/health.json` exists | **`BLOCKED`** |
| **CORS (`Access-Control-*`)** | Same-origin static assets; no wildcard CORS | Not emitted (`null`) | Not emitted (`null`) | N/A | **`PARTIALLY VERIFIED`** |

---

## 2. Hosting Recommendations (Zero CSP Weakening)

1. Emit all HTTP security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control`) from the Cloud Run serving layer (Nginx/Express/Cloud CDN response headers) rather than relying on `dist/_headers`.
2. **Iframe Compatibility Decision:** Only emit `X-Frame-Options: SAMEORIGIN` and `frame-ancestors 'self'` when standalone deployment is intended; if hosted inside authorized AI Studio preview iframes, replace `X-Frame-Options` with an explicit `frame-ancestors 'self' https://aistudio.google.com ...` directive.
3. Re-run `node tooling/verify-cloudrun-staging.mjs --url=<authorized-origin> --strict` once staging returns `HTTP 200` to confirm **`VERIFIED`** across all header checks.
