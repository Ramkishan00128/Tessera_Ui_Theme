# Updated Release Blockers & Open Risks Register — Tessera UI (Phase 11.6)

Updated status of Phase 11.5 blockers (`BLK-01`–`BLK-03`), `P2` risks (`RSK-01`–`RSK-03`), and `P3` hygiene items (`HYG-01`–`HYG-05`) at the conclusion of Phase 11.6.

---

## 1. Release-Blocking Gates (`BLOCKED` / `NOT VERIFIED` — Must Pass Externally Before Release)

| ID | Blocker | Infrastructure Delivered in Phase 11.6 | Current Live Status | Action Required to Clear Blocker |
| :--- | :--- | :--- | :--- | :--- |
| **BLK-01** | **Real Browser Execution** (`PLAYWRIGHT_BROWSER_RESULTS.md`, `ACCESSIBILITY_BROWSER_RESULTS.md`) | `playwright.config.ts`, `6`-file Playwright + `@axe-core/playwright` suite (`tests/e2e/phase11/*`), `.github/workflows/phase-11-browser-verification.yml` | **`BLOCKED`** *(Chromium absent in sandbox; `0` live runs)* | Trigger `.github/workflows/phase-11-browser-verification.yml` in GitHub Actions against a `200 OK` staging origin; verify `8/8` tests pass & inspect viewport screenshots |
| **BLK-02** | **Lighthouse & Core Web Vitals** (`LIGHTHOUSE_PERFORMANCE_RESULTS.md`) | `tooling/run-lighthouse-audit.mjs`, `.github/workflows/phase-11-lighthouse.yml` (`lighthouse@13.9.0`, `>= 3` desktop + `>= 3` mobile runs) | **`NOT VERIFIED`** *(`0/3` desktop & `0/3` mobile runs; `lighthouse` CLI & Chromium absent)* | Trigger `.github/workflows/phase-11-lighthouse.yml` (`runs: 3`); verify metrics & triage Google Font blocking if LCP/Performance thresholds fail |
| **BLK-03** | **Live Cloud Run Staging & HTTP Security Headers** (`CLOUD_RUN_EXTERNAL_VERIFICATION.md`, `HTTP_SECURITY_HEADERS_RESULTS.md`) | `tooling/verify-cloudrun-staging.mjs` live probe + GCP WIF `id_token` workflow auth | **`BLOCKED`** *(Dev URL `HTTP 302` auth gate; Shared URL `HTTP 404`; Cloud Run ignores `_headers`)* | Deploy `dist/` behind Cloud Run / edge proxy emitting production HTTP security headers + `Cache-Control`; confirm `verify-cloudrun-staging.mjs --strict` exits `0` (`VERIFIED`) |

---

## 2. Open `P2` & `P3` Items Carried Forward

| ID | Severity | Status After Phase 11.6 | Exact Disposition |
| :--- | :---: | :--- | :--- |
| **RSK-01** | **P2** | **`PARTIALLY REMEDIATED`** | JSDOM `vitest-axe` tests added & passing (`3/3` in `blocks-and-form-context.test.tsx`); Chromium `@axe-core/playwright` & manual screen-reader / `forced-colors` checks remain open inside `BLK-01` |
| **RSK-02** | **P2** | **`ASSESSED / PROPOSAL READY`** | Strict-CSP hashes (`sha256-...`), Next.js `nonce` pattern, and Vite external-script pattern documented in `CSP_INTEGRATION_REVIEW.md`; source doc edit (`guidesData.ts` & `packages/themes/README.md`) queued |
| **RSK-03** | **P2** | **`NOT VERIFIED`** | `pnpm` binary missing locally; live `tailwindcss@3` PostCSS CLI compilation requires CI runner matrix |
| **HYG-01** | **P3** | **`OPEN`** | Minor doc byte drift in `BUNDLE_SIZE_REPORT.md` vs live `check:bundles` / `check:tarballs` |
| **HYG-02** | **P3** | **`OPEN`** | 4 pre-existing strictness lines in untouched `packages/*/tests/**` excluded from `tsconfig.tests.json` |
| **HYG-03** | **P3** | **`REMEDIATED`** | **Closed:** `0` React `act()` warnings across `36/36` test files / `172/172` tests; `sample-projects.test.ts` given `15s` timeout |
| **HYG-04** | **P3** | **`OPEN`** | `docs-api-json` lazy chunk `541.65 kB` raw triggers Vite `> 500 kB` warning; `apps/docs/vite.config.ts` lacks `manualChunks` |
| **HYG-05** | **P3** | **`OPEN`** | `packages/themes/src/schema.ts:159` permits non-Google font hosts not allowlisted in default CSP |
