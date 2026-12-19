# HTTP Security Headers Results — Tessera UI (Phase 11.7)

**Overall Classification:** **`BLOCKED`** *(Actual `200 OK` application HTTP response headers remain unreachable on Cloud Run; only the `302` auth-proxy layer, `404` response, and build-time `<meta>` tags could be verified)*

---

## 1. Live Header Capture vs Intended Policy (`public/_headers`)

| Header / Control | Intended Policy (`public/_headers`) | Cloud Run Dev (`302` Auth Proxy) | Cloud Run Shared (`404`) | Build Output (`dist/index.html`) | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **HTTPS & TLS** | TLS required; HTTP redirects to HTTPS | `HTTP/2` TLS (`WR2` valid until `Feb 22 2027`); `http://` -> `302` HTTPS | `HTTP/2` TLS (`WR2`); `http://` -> `404` | N/A | **`PARTIALLY VERIFIED`** |
| **Content-Security-Policy** | `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'` | Auth proxy sends `frame-ancestors 'self' https://aistudio.google.com ...` only | Absent (`null`) | `<meta http-equiv="Content-Security-Policy" ...>` injected (`script-src 'self'`, `object-src 'none'`) | **`BLOCKED`** *(HTTP header unverified on `200`)* |
| **Strict-Transport-Security** | `max-age=31536000; includeSubDomains` | Absent (`null`) | Absent (`null`) | Not enforceable via `<meta>` | **`BLOCKED`** |
| **X-Content-Type-Options** | `nosniff` | Absent (`null`) | Absent (`null`) | Not enforceable via `<meta>` | **`BLOCKED`** |
| **Referrer-Policy** | `strict-origin-when-cross-origin` | Absent (`null`) | Absent (`null`) | `<meta name="referrer" content="strict-origin-when-cross-origin" />` present | **`BLOCKED`** *(HTTP header)* |
| **Permissions-Policy** | `camera=(), microphone=(), geolocation=(), payment=()` | Absent (`null`) | Absent (`null`) | Not enforceable via `<meta>` | **`BLOCKED`** |
| **X-Frame-Options** | `SAMEORIGIN` *(standalone only; conflicts with authorized cross-origin iframes)* | Not sent (`frame-ancestors` used instead) | Absent | `frame-ancestors` ignored inside `<meta>` | **`BLOCKED`** |
| **Cache-Control (`/assets/*`)** | `public, max-age=31536000, immutable` | Not reached | Not reached | N/A | **`BLOCKED`** |
| **Cache-Control (`/health.json`)** | `no-store` | `302` redirect | `404` | `dist/health.json` exists | **`BLOCKED`** |
| **CORS (`Access-Control-*`)** | Same-origin static assets (no wildcard `*`) | Not emitted | Not emitted | N/A | **`PARTIALLY VERIFIED`** |

*Note: All `set-cookie` values were redacted as `[REDACTED]` in `evidence/cloudrun-dev-probe.json`.*
