# Phase 12 Entry Criteria — Tessera UI

**Current Status:** **`BLOCKED` — Phase 12 must NOT begin until all entry criteria below are satisfied.**

---

## 1. Mandatory Entry Conditions

1. **Close `BLK-03` (Staging Deployment & Security Headers):**
   - Maintainer approves the target GCP staging project, region, service name, non-root `nginxinc/nginx-unprivileged:1.27-alpine` Dockerfile (digest-pinned, frozen lockfile, `.dockerignore`), and private IAM configuration.
   - Deployed staging service passes `node tooling/verify-cloudrun-staging.mjs --url="https://<staging-host>" --strict` (exit `0`, `HTTP 200` on `/` and `/health.json`, all 5 security headers verified on live HTTP responses).
2. **Close `BLK-01` (Remote Playwright Verification):**
   - Repository pushed to GitHub; `.github/workflows/phase-11-browser-verification.yml` passes remotely against the staging URL with `0` serious/critical axe violations, `0px` document overflow across all 4 viewports, and archived artifacts/run ID.
3. **Close `BLK-02` (Lighthouse Performance Audits):**
   - `.github/workflows/phase-11-lighthouse.yml` (`runs=3`) completes `3` valid desktop and `3` valid mobile runs with archived JSON/HTML reports and median evaluation against targets (Perf ≥ 90, A11y ≥ 95, Best Practices ≥ 95, SEO ≥ 90, LCP ≤ 2.5s, CLS ≤ 0.1, TBT ≤ 200ms).
4. **Accept Phase 11.9 Certification:**
   - Re-issue certification as `A. READY FOR PHASE 12 REVIEW` after independent evidence review.
5. **Explicit User Approval:**
   - Maintainer explicitly authorizes starting Phase 12 with agreed scope and acceptance criteria.

*Note: Even after Phase 12 review approval, npm publishing and production deployment require separate explicit release authorization.*
