# Phase 11 Final Release Certification — Tessera UI

**Certification Date:** `2026-12-18`  
**Phase Evaluated:** Phase 11 + P0 Security Remediation + Phase 11.5 Verification + Phase 11.6 External Verification Preparation & Regression Audit  
**Certification Verdict:**

## **`C. NOT READY — REMEDIATION REQUIRED`**

---

## 1. Certification Basis

Per Section 9 certification rules (*"Only issue PRODUCTION READY if Chromium Playwright tests passed against an authorized running app, Lighthouse desktop and mobile medians passed with no unresolved P0/P1 regressions, live Cloud Run origin and security headers were actually verified, and all local build, lint, test, bundle, and security checks passed"*):

1. **What Is Now Verified & Operational (`VERIFIED`):**
   - Full local quality & package regression passes freshly (`14/14` workspace, TypeScript, ESLint, Prettier, `publint` `15/15`, SemVer `15/15`, bundle budgets `24/24`, tarball checks `15/15`, release dry-run, and benchmark).
   - Vitest coverage expanded to **`36/36` test files / `172/172` tests passing**, with **`0` React `act()` warnings** (`HYG-03` closed) and **`RSK-01` unit `axe()` harnesses** covering `AnalyticsBento`, `AuthCard`, and `FormFieldContext`.
   - Dependency audit via `bun audit` passes with **0 vulnerabilities across 570 packages**.
   - Reproducible external CI automation is implemented and validated for **`BLK-01`** (`playwright.config.ts`, `tests/e2e/phase11/*`, `.github/workflows/phase-11-browser-verification.yml`), **`BLK-02`** (`tooling/run-lighthouse-audit.mjs`, `.github/workflows/phase-11-lighthouse.yml`), and **`BLK-03`** (`tooling/verify-cloudrun-staging.mjs`).

2. **Why Certification Remains `C. NOT READY — REMEDIATION REQUIRED`:**
   - **BLK-01 (`BLOCKED`):** Real Chromium execution could not run (`chrome-headless-shell` binary missing in container; `0` live Playwright browser passes completed).
   - **BLK-02 (`NOT VERIFIED`):** `lighthouse` CLI (`lighthouse@13.9.0`) and Chromium are absent locally; `0/3` desktop and `0/3` mobile Lighthouse runs completed.
   - **BLK-03 (`BLOCKED` / `FAILED_NOT_FOUND`):** Fresh Cloud Run probes confirm the Development origin (`https://ais-dev-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app`) returns `HTTP/2 302 -> /__cookie_check.html`, the Shared Preview origin (`https://ais-pre-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app`) returns `HTTP/2 404` on `/` and `/health.json`, and Cloud Run lacks an active HTTP server/edge-proxy configuration emitting the `/public/_headers` security policy.

---

## 2. Exact Operator Checklist to Achieve `PRODUCTION READY`

1. **Deploy Staging Origin with HTTP Security Headers:** Publish the built `dist/` bundle behind Cloud Run / edge proxy configured to send production HTTP headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `/assets/*` immutable caching, `/health.json` `no-store`) and confirm `node tooling/verify-cloudrun-staging.mjs --url=<staging_url> --strict` exits `0` (`VERIFIED`).
2. **Execute External Browser CI (`BLK-01`):** Dispatch `.github/workflows/phase-11-browser-verification.yml` in GitHub Actions against the authorized `staging_url` (with optional WIF variables if private Cloud Run); confirm `8/8` Playwright + `@axe-core/playwright` + 4-viewport tests pass and inspect captured screenshots/reports.
3. **Execute External Lighthouse CI (`BLK-02`):** Dispatch `.github/workflows/phase-11-lighthouse.yml` (`runs: 3`); inspect desktop & mobile medians in `lighthouse-summary.json` and remediate any failing Core Web Vital threshold.
4. **Close Remaining Docs/Matrix Follow-Ups (`RSK-01` AT, `RSK-02`, `RSK-03`):** Complete manual VoiceOver/NVDA & `forced-colors` checks on staging, apply the strict-CSP documentation updates in `src/docs/guidesData.ts` & `packages/themes/README.md`, and verify `pnpm` + `tailwindcss@3` PostCSS CLI in CI.
5. **Final Re-Certification:** Review the captured CI artifacts and issue updated certification before executing `.github/workflows/release.yml` or beginning Phase 12.
