# Final Release Blockers — Tessera UI (Phase 11.7)

**Release Gate Status:** **`C. NOT READY — REMEDIATION REQUIRED`**  
**Total Release-Blocking Items:** **`5`** (`BLK-01`, `BLK-02`, `BLK-03`, plus newly discovered real-browser defects **`A11Y-01`** and **`RESP-01`**)

---

## 1. Critical External & Real-Browser Blockers

| ID | Priority | Category | Current Status | Root Cause & Concrete Evidence | Exact Remediation Required |
| :--- | :---: | :--- | :---: | :--- | :--- |
| **BLK-01** | **P0** | Real Staging Browser Verification | **`BLOCKED`** | `.github/workflows/phase-11-browser-verification.yml` could not be dispatched from this environment (no `.git` repo, no `gh` CLI, no `200 OK` staging URL). Local pre-staging Chromium smoke (`dist/`, rev `1247`) ran `6/8` green after fixing 3 `theme-studio.spec.ts` bugs, but does **not** clear staging acceptance. | Push repository with `.github/workflows/`, fix `A11Y-01` & `RESP-01`, deploy an authorized staging origin, and execute `phase-11-browser-verification.yml` (record GitHub Actions run ID & passing artifact upload). |
| **BLK-02** | **P0** | Lighthouse & Core Web Vitals | **`BLOCKED`** | `.github/workflows/phase-11-lighthouse.yml` could not be dispatched remotely; `lighthouse` CLI is absent locally (`npx --no-install lighthouse --version` exited `1`); no `200 OK` staging origin exists (`0/3` desktop, `0/3` mobile runs completed). | Execute `phase-11-lighthouse.yml` (`runs=3`) against the authorized staging origin, capture median Performance/Accessibility/Best Practices/SEO scores plus FCP/LCP/TBT/CLS/SI, and confirm no regressions (check render-blocking Google Fonts in `index.html:21-24`). |
| **BLK-03** | **P0** | Cloud Run Staging & HTTP Security Headers | **`BLOCKED`** | Dev URL returns `HTTP/2 302 -> /__cookie_check.html` (`BLOCKED_AUTH`); Shared Preview returns `HTTP/2 404` (`FAILED_NOT_FOUND`); Legacy URL returns `HTTP/2 302`. No `Dockerfile`, `nginx.conf`, Express server, or Cloud Run manifest exists in the repo, and Cloud Run does not parse `public/_headers`. | Add an explicit HTTP serving/header layer (e.g., `nginx:alpine` or Cloud CDN / External HTTPS Load Balancer matching `public/_headers`), deploy to an authorized Cloud Run staging service returning `200 OK` on `/` and `/health.json`, and pass `node tooling/verify-cloudrun-staging.mjs --url=<origin> --strict` (exit `0`). |
| **A11Y-01** | **P1** | Real-Browser WCAG 2.1 AA Accessibility | **`FAILED`** | Discovered by real Chromium `@axe-core/playwright` scan on built `dist/`: `label-content-name-mismatch` (`serious`, WCAG 2.5.3) on `button[aria-label="Search documentation"]` (`src/App.tsx:376`, all 6 routes) and `button[aria-label="Switch preview to dark mode"]` (Components), plus `scrollable-region-focusable` (`serious`) on the Guides `.overflow-x-auto.p-3.5` code block. | Update `src/App.tsx:380` (`<kbd aria-hidden="true">⌘K</kbd>` and align `aria-label`), align the Components dark-mode preview button's accessible name, and add `tabIndex={0}` to scrollable code blocks; re-run `accessibility.spec.ts` to confirm `0` serious/critical violations. |
| **RESP-01** | **P2** | Mobile Responsive Overflow (`390×844`) | **`FAILED`** | Discovered by real Chromium `responsive.spec.ts` on built `dist/`: Theme Studio overflows horizontally at `390×844` (`scrollWidth=454`, `innerWidth=390`, `+64px`) due to `div.ts-tabs-list.ts-tabs-list--pill` (`width: 404px`, `right: 454px`). | Constrain the Theme Studio pill tab-list wrapper with `max-w-full overflow-x-auto` (or responsive wrapping); re-run `responsive.spec.ts` at `390×844` to confirm `scrollWidth <= innerWidth`. |

---

## 2. Secondary Non-Blocking Open Items (Tracked in `P2_P3_FINDINGS_RECONCILIATION.md`)

- **RSK-03 (`BLOCKED`):** `pnpm` & `tailwindcss@3` PostCSS CLI matrix unexecuted locally (schedule in CI).
- **HYG-03 (`DOCUMENTED NON-BLOCKING`):** `1` transient `act()` warning on `App` inside `tests/integration/docs-portal.test.tsx` (original `7` remained `0`).
- **CI Hardening (`DOCUMENTED NON-BLOCKING`):** Add `--strict` to `verify-cloudrun-staging.mjs` in Phase 11 workflows, pin GitHub Actions to 40-char commit SHAs, and add explicit `permissions: { contents: read }` to `.github/workflows/ci.yml`.
- **Docs / Bundle Hygiene (`DOCUMENTED NON-BLOCKING`):** `RSK-02` CSP docs proposals, `HYG-01` `BUNDLE_SIZE_REPORT.md` sync, `HYG-02` 4 untouched `packages/*/tests/**` typing lines, `HYG-04` `docs-api-json` chunk splitting, `HYG-05` third-party font CSP documentation.
- **Manual Assistive-Technology Checks (`NOT VERIFIED`):** VoiceOver/NVDA walkthrough and CSS `forced-colors: active` verification.
