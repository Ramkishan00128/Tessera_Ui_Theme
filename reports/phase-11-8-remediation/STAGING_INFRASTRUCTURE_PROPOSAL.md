# Staging Infrastructure Proposal — Tessera UI (Phase 11.8)

**Deployment Status:** **`BLOCKED` (Proposal Only — No Infrastructure Added or Deployed Automatically)**  
**Goal:** Minimal Cloud Run serving configuration that emits real HTTP security headers matching `public/_headers`, preserves Cloud Run IAM authentication, and supports authorized Playwright and Lighthouse runs.

---

## 1. Current Gap Confirmed in Repository

- Root portal builds strictly as a static Vite SPA (`dist/index.html`, `dist/assets/*`, `dist/health.json`, `dist/_headers`).
- No `Dockerfile`, `nginx.conf`, Express server entrypoint, or Cloud Run manifest exists in the repository.
- Google Cloud Run / Google Frontend does **not** natively parse Netlify/Cloudflare `_headers` files, so `dist/_headers` does not apply HTTP headers automatically.
- `vite.config.ts` injects a `<meta http-equiv="Content-Security-Policy">` tag for build output, which cannot express `Strict-Transport-Security`, `X-Frame-Options`, `Permissions-Policy`, `frame-ancestors`, or `Cache-Control`.

---

## 2. Proposed Minimal Serving Architecture (Option A: `nginx:alpine` Container on Cloud Run)

### Proposed `nginx.conf` (not yet committed — awaiting maintainer approval)

```nginx
server {
  listen 8080;
  server_name _;
  root /usr/share/nginx/html;
  index index.html;

  server_tokens off;

  # Global security headers (aligned with public/_headers)
  add_header X-Content-Type-Options "nosniff" always;
  add_header X-Frame-Options "SAMEORIGIN" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;
  add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;
  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
  add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'" always;

  location = /health.json {
    default_type application/json;
    add_header Cache-Control "no-store" always;
    # Re-declare security headers because nginx add_header does not inherit into child blocks that define add_header
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'" always;
    try_files $uri =404;
  }

  location /assets/ {
    add_header Cache-Control "public, max-age=31536000, immutable" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    try_files $uri =404;
  }

  location / {
    add_header Cache-Control "no-cache" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'" always;
    try_files $uri /index.html;
  }
}
```

### Proposed `Dockerfile` (Multi-Stage Static Build -> Unprivileged Nginx)

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json bun.lock ./
COPY . .
RUN npm install --no-audit --no-fund && npm run build:all && npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
```

*(Alternative Option B: Attach Google Cloud External HTTPS Load Balancer / Cloud CDN with custom response header rules mirroring `public/_headers` in front of a private Cloud Run service.)*

---

## 3. Security Header & `getThemeInitScript()` CSP Evaluation

| Header | Emitted by Proposal | Exact Value / Compliance |
| :--- | :---: | :--- |
| **`Content-Security-Policy`** | Yes | Strict `default-src 'self'; script-src 'self'; ... frame-ancestors 'self'` |
| **`Strict-Transport-Security`** | Yes | `max-age=31536000; includeSubDomains` |
| **`X-Content-Type-Options`** | Yes | `nosniff` |
| **`Referrer-Policy`** | Yes | `strict-origin-when-cross-origin` |
| **`Permissions-Policy`** | Yes | `camera=(), microphone=(), geolocation=(), payment=()` |

**`getThemeInitScript()` CSP Integration:**
- Current docs portal `index.html` does **not** inject an inline `<script>` (`script-src 'self'` remains unbroken).
- For downstream consumers (Next.js App Router/Pages Router or Vite apps) using `getThemeInitScript()`, continue documenting strict CSP options (`sha256-...` hash, per-request `nonce`, or externalized `/theme-init.js`) rather than adding `'unsafe-inline'` to `script-src`.
- Note: When deploying privately on Cloud Run (`--no-allow-unauthenticated`), GitHub Actions uses Workload Identity Federation (`google-github-actions/auth@v2`) with `token_format: id_token` and `id_token_audience` set to the staging URL — preserving authentication without opening the service publicly.
