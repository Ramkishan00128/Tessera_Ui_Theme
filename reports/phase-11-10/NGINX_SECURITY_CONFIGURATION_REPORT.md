# Nginx Security Configuration Report — Tessera UI (Phase 11.10)

**Static Configuration Validation:** **`VERIFIED`** *(`evidence/container-static-validation.json`)*  
**Live Deployed HTTP Header Verification (`BLK-03`):** **`BLOCKED`** *(configuration inspection is NOT equivalent to live HTTP evidence)*

---

## 1. Routing & Cache Controls (`/nginx.conf`)

| Location | Behavior | Cache-Control | Security Headers Declared |
| :--- | :--- | :--- | :---: |
| `location ~ /\.` | Deny all dotfiles | — | Denied (`deny all`) |
| `location = /_headers` | Return `404` (hide static header metadata) | — | Blocked |
| `location = /health.json` | Serve JSON (`default_type application/json`), `=404` if absent | `no-store` | All `6` headers (`always`) |
| `location /assets/` | Fingerprinted assets; `error_page 404 = @not_found` | `public, max-age=31536000, immutable` | All `6` headers (`always`) |
| `location @not_found` | Prevent caching `404` as SPA HTML | `no-store` | All `6` headers (`always`) |
| `location /` | SPA fallback (`try_files $uri /index.html;`) | `no-cache` | All `6` headers (`always`) |

Static structural checks: `balancedBraces: true` (`7`/`7`), `listens8080: true`, `serverTokensOff: true`, `hasUnsafeEval: false`, `hasWildcardCsp: false`, all 5 core security headers repeated across all 4 response locations (`4`/`4`).

---

## 2. Content-Security-Policy Alignment

```text
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'
```

- Matches `vite.config.ts` and `public/_headers`.
- Permits Google Fonts stylesheets/fonts, data/blob images, inline style attributes required by runtime theme CSS custom property updates, and strict `script-src 'self'`.
- Zero `*` wildcards, zero `unsafe-eval`, zero unapproved external script origins.
- Downstream consumers calling `getThemeInitScript()` should use SHA-256 hashes, per-request nonces, or externalized scripts (no `script-src 'unsafe-inline'`).

*Live `nginx -t` and live HTTPS response-header verification via `verify-cloudrun-staging.mjs --strict` remain `BLOCKED` until Docker/Cloud Run access is available.*
