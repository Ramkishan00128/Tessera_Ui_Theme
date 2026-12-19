# Staging Deployment Report — Tessera UI (Phase 11.9)

**Deployment Status:** **`BLOCKED` (Awaiting Prerequisites & Explicit Human Approval)**  
**Infrastructure Mutations Performed:** **`NONE`** *(no `Dockerfile`, `nginx.conf`, or Cloud Run service created or modified)*

---

## 1. Critical Evaluation of Phase 11.8 Staging Proposal

Reviewed `reports/phase-11-8-remediation/STAGING_INFRASTRUCTURE_PROPOSAL.md`:

| Area | Phase 11.8 Proposal | Phase 11.9 Finding & Recommended Tightening |
| :--- | :--- | :--- |
| **Runtime user** | `FROM nginx:1.27-alpine` | **Runs as `root` by default.** Switch to **`nginxinc/nginx-unprivileged:1.27-alpine`** (runs non-root UID `101` on port `8080`). |
| **Base image pinning** | Floating minor tag (`1.27-alpine`) | Pin both build and runtime base images by SHA-256 digest before staging deploy. |
| **Reproducible install** | `npm install --no-audit --no-fund` | Repo commits `bun.lock` and `pnpm-lock.yaml` (no `package-lock.json`). Use `bun install --frozen-lockfile` or `corepack enable pnpm && pnpm install --frozen-lockfile`. |
| **Image hygiene** | Missing `.dockerignore` | Add `.dockerignore` excluding `.git`, `node_modules`, `reports`, `tests`, `.env*`, `*.log`, and temporary artifacts so no sensitive files enter build context. |
| **Headers, caching & SPA fallback** | `nginx.conf` matches `public/_headers`, `no-cache` on `/`, `immutable` on `/assets/*`, `no-store` on `/health.json`, `try_files $uri /index.html` | **Verified sound** (note: `add_header` is re-declared in child `location` blocks so nginx does not drop security headers). |
| **CSP compatibility** | `script-src 'self'`, `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`, `font-src 'self' https://fonts.gstatic.com data:`, `connect-src 'self'`, `frame-ancestors 'self'` | **Verified sound** — no `unsafe-eval` or broad wildcards; `index.html` has zero inline scripts. |

---

## 2. Deployment Approval Gate (STOP — Explicit Approval Required)

No Cloud Run deployment may occur until the maintainer supplies and approves all 9 fields below:

| # | Approval Item | Current Value / Status |
| :-: | :--- | :--- |
| 1 | **Target cloud project** | **`UNKNOWN` — maintainer must supply (must NOT be production)** |
| 2 | **Target region** | **`UNKNOWN` — maintainer must supply** |
| 3 | **Staging service name** | **`UNKNOWN` — maintainer must supply** |
| 4 | **Deployment image / build source** | Multi-stage Dockerfile (`node:22-alpine` -> `nginxinc/nginx-unprivileged:1.27-alpine`, digest-pinned, `.dockerignore` added) |
| 5 | **Expected staging URL** | **`UNKNOWN` — assigned on first Cloud Run deploy** |
| 6 | **Resource / cost implications** | Scale-to-zero (`min-instances=0`, `max-instances=1`, `256Mi–512Mi` RAM, `1 vCPU`) — low staging footprint |
| 7 | **Authentication / access** | Private (`--no-allow-unauthenticated`); CI invokes via GCP WIF short-lived `id_token` (`roles/run.invoker`) |
| 8 | **Rollback approach** | Shift 100% traffic back to previous Cloud Run revision (`gcloud run services update-traffic --to-revisions=<prev>=100`) or delete staging service |
| 9 | **Exact infrastructure changes** | Commit `Dockerfile`, `nginx.conf`, `.dockerignore`, and deploy one private Cloud Run staging service |

---

## 3. Deployment Record

- **Build Identifier:** `NOT APPLICABLE` (deployment blocked)
- **Image Digest:** `NOT APPLICABLE` (deployment blocked)
- **Deployment Timestamp:** `NOT APPLICABLE` (deployment blocked)
- **Cloud Run Service Revision:** `NOT APPLICABLE` (deployment blocked)
- **Deployment Command / Workflow Reference:** Not executed
- **Health-Check Result:** `BLOCKED` (see `CLOUD_RUN_SECURITY_VERIFICATION.md`)
