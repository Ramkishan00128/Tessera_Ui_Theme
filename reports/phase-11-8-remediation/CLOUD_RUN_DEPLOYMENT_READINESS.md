# Cloud Run Deployment Readiness — Tessera UI (Phase 11.8)

**Deployment Status:** **`BLOCKED`** *(No `gcloud` CLI, no GCP credentials, no authorized staging deployment executed in Phase 11.8)*

---

## 1. Current Cloud Run Origin Status (Historical Phase 11.7 Live Probes — Unchanged)

| Origin | Last Probed Status | Classification | Reason |
| :--- | :---: | :---: | :--- |
| `https://ais-dev-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app` | `HTTP/2 302` (`/` & `/health.json`) | `BLOCKED_AUTH` | Redirects to `/__cookie_check.html` (platform cookie gate) |
| `https://ais-pre-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app` | `HTTP/2 404` (`0 B`) | `FAILED_NOT_FOUND` | Preview route not serving |

*(Phase 11.8 did not re-deploy, alter IAM, or bypass Cloud Run authentication.)*

---

## 2. Required Maintainer Permissions & Setup

To deploy and verify an authorized **private** Cloud Run staging service:

1. **GCP IAM Roles:**
   - `roles/run.admin` + `roles/artifactregistry.writer` (deploying maintainer or CI deployer)
   - `roles/iam.workloadIdentityUser` (binding GitHub Actions OIDC subject to deployer/invoker SA)
   - `roles/run.invoker` on the staging service for the CI verification service account
2. **GitHub Repository Variables (non-secret):**
   - `GCP_WORKLOAD_IDENTITY_PROVIDER`
   - `GCP_SERVICE_ACCOUNT`
3. **Authentication Boundary:** Keep Cloud Run private (`--no-allow-unauthenticated`). Pass short-lived OIDC `id_token` via `STAGING_AUTH_TOKEN` (already masked via `::add-mask::` in both Phase 11 GitHub Actions workflows).

---

## 3. Staging Deployment Checklist

- [ ] Review and approve `STAGING_INFRASTRUCTURE_PROPOSAL.md` (`nginx.conf` + `Dockerfile`, or Cloud CDN/Load Balancer headers).
- [ ] Push Phase 11.8 commits (including `A11Y-01` & `RESP-01` fixes and updated Playwright specs) to GitHub.
- [ ] Build container image and deploy private staging Cloud Run revision (`--port=8080 --no-allow-unauthenticated`).
- [ ] Verify authorized response headers and health payload with strict mode:
  ```bash
  STAGING_AUTH_TOKEN="$(gcloud auth print-identity-token --audiences=https://<staging-host>)" \
  node tooling/verify-cloudrun-staging.mjs --url="https://<staging-host>" --strict --out=cloudrun-staging-verify.json
  ```
- [ ] Confirm exit code `0`, `HTTP 200` on `/` and `/health.json`, JSON payload `{"status":"ok","service":"tessera-ui-docs","version":"0.1.0"}`, immutable caching on `/assets/*`, and all 5 security headers present.
- [ ] Dispatch `.github/workflows/phase-11-browser-verification.yml` and `.github/workflows/phase-11-lighthouse.yml` (`runs=3`).
