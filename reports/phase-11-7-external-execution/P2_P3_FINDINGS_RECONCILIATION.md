# P2 & P3 Findings Reconciliation — Tessera UI (Phase 11.7)

This register reconciles every `P2` risk (`RSK-01`–`RSK-03`), `P3` hygiene item (`HYG-01`–`HYG-05`), and newly discovered Phase 11.7 real-browser finding (`A11Y-01`, `RESP-01`) using strictly the five allowed status classifications:

- **`FIXED AND VERIFIED`**
- **`DOCUMENTED NON-BLOCKING`**
- **`BLOCKED`**
- **`FAILED`**
- **`ACCEPTED RISK`**

*(No runtime source files in `packages/*/src/**` or `src/**` were modified during Phase 11.7.)*

---

## 1. Prior P2 Moderate Items (`RSK-01`–`RSK-03`)

| ID | Description | Phase 11.7 Evidence & Verification | Final Status | Required Next Action |
| :--- | :--- | :--- | :--- | :--- |
| **RSK-01** | `Analytics Bento Block`, `Auth Card Block`, `FormContext` JSDOM `axe()` tests & real-browser accessibility coverage | JSDOM unit tests (`tests/accessibility/blocks-and-form-context.test.tsx`) passed inside fresh `vitest run` (`172/172`, `0` failed). However, real Chromium `@axe-core/playwright` scan on built `dist/` flagged serious WCAG 2.1 AA violations (`A11Y-01`), and staging browser/AT checks remain unexecuted. | **`FAILED`** *(Unit/JSDOM passes; real-browser `@axe-core/playwright` failed on `A11Y-01`; staging/AT blocked)* | Fix `A11Y-01` in `src/`, then execute `.github/workflows/phase-11-browser-verification.yml` + manual VoiceOver/NVDA & `forced-colors` QA |
| **RSK-02** | Strict-CSP integration guidance for `getThemeInitScript()` and Pages Router `suppressHydrationWarning` | Audited in `CSP_FINAL_REVIEW.md`; concrete `sha256`, Next.js `nonce`, and Vite external-script integration patterns remain ready as documentation proposals. Runtime source & docs untouched. | **`DOCUMENTED NON-BLOCKING`** | Maintainer approval to apply proposed doc updates in `src/docs/guidesData.ts` & `packages/themes/README.md` |
| **RSK-03** | Missing `pnpm` binary; Tailwind CSS v3 PostCSS CLI compatibility matrix unexecuted | `pnpm` remains absent in this container (`node v22.24.0`, `npm 10.9.9`, `yarn 1.22.22`, `bun 1.4.5`, `corepack` present). Live `tailwindcss@3` PostCSS CLI matrix could not be executed locally. | **`BLOCKED`** | Run `pnpm` & `tailwindcss@3` PostCSS CLI compatibility matrix in external CI |

---

## 2. Prior P3 Hygiene & Drift Items (`HYG-01`–`HYG-05`)

| ID | Description | Phase 11.7 Evidence & Verification | Final Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **HYG-01** | Minor byte drift in `BUNDLE_SIZE_REPORT.md` vs live `check:bundles` / `check:tarballs` | Fresh `check:bundles` (`exit 0`, `488 ms`) and `check:tarballs` (`exit 0`, `18,985 ms`, `15/15` passed) confirm all budgets pass; legacy report tables retain minor byte drift. | **`DOCUMENTED NON-BLOCKING`** | Regenerate `BUNDLE_SIZE_REPORT.md` tables from `tooling/release-checks.mjs` in next docs maintenance pass |
| **HYG-02** | 4 pre-existing strictness errors in `packages/components/tests/` & `packages/motion/tests/` excluded from `tsconfig.tests.json` | Fresh `npm run typecheck:tests` passed (`exit 0`, `10,362 ms`) covering root `tests/**` and `tests/e2e/phase11/*.ts`. Pre-existing package test files left untouched. | **`DOCUMENTED NON-BLOCKING`** | Fix 4 typing lines in `packages/*/tests/**` and include them in `tsconfig.tests.json` |
| **HYG-03** | Prior `7` React `act(...)` stderr warnings & `sample-projects.test.ts` `5000ms` timeout margin | Fresh Phase 11.7 `vitest run` (`172/172` passed, `164,364 ms`) confirmed the original `7` `act()` warnings remain **`0`**, but observed **`1` transient `act()` warning** (`An update to App inside a test was not wrapped in act(...)`) in `tests/integration/docs-portal.test.tsx`. | **`DOCUMENTED NON-BLOCKING`** | Investigate and flush async update in `tests/integration/docs-portal.test.tsx` so warning count returns strictly to `0` |
| **HYG-04** | Root `docs-api-json` chunk (`541.65 kB` raw / `43.55 kB` gz) triggers Vite `> 500 kB` warning; `apps/docs/vite.config.ts` lacks `manualChunks` | Confirmed in fresh `npm run build` (`exit 0`, `5,975 ms`). Chunk is lazy-loaded and excluded from the `8` initial boot chunks. | **`DOCUMENTED NON-BLOCKING`** | Split `api-reference.json` per package and mirror `manualChunks` in `apps/docs/vite.config.ts` |
| **HYG-05** | `packages/themes/src/schema.ts:159` permits `fonts.bunny.net` / `use.typekit.net` while CSP restricts to `fonts.googleapis.com` | Verified in `CSP_FINAL_REVIEW.md` and `vite.config.ts`. No unexpected font hosts loaded during local Chromium smoke tests (`fonts.googleapis.com` & `fonts.gstatic.com` only). | **`DOCUMENTED NON-BLOCKING`** | Document CSP `style-src` / `font-src` extension guidance for custom Bunny Fonts or Typekit usage |

---

## 3. Newly Discovered Phase 11.7 Real-Browser Defects (Left Unmodified in `src/`)

| ID | Severity | Description | Evidence | Final Status | Minimal Fix Needed |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **A11Y-01** | **P1 / Serious** | `@axe-core/playwright` flagged WCAG 2.1 AA violations on built `dist/`: `label-content-name-mismatch` (`wcag253`) on `button[aria-label="Search documentation"]` (`src/App.tsx:376`, all 6 routes) and `button[aria-label="Switch preview to dark mode"]` (Components), plus `scrollable-region-focusable` on the Guides `.overflow-x-auto.p-3.5` code container | `ACCESSIBILITY_FINAL_RESULTS.md`, `PLAYWRIGHT_EXECUTION_RESULTS.md` | **`FAILED`** | Align `aria-label` with visible text (`<kbd aria-hidden="true">⌘K</kbd>` or omit overriding `aria-label`) and add `tabIndex={0}` to scrollable code blocks |
| **RESP-01** | **P2 / Moderate** | At `390×844` mobile viewport, Theme Studio overflows horizontally (`scrollWidth=454`, `innerWidth=390`, `+64px`) caused by `div.ts-tabs-list.ts-tabs-list--pill` (`width: 404px`, `right: 454px`, `overflowX: visible`) | `PLAYWRIGHT_EXECUTION_RESULTS.md`, `evidence/playwright-local/` | **`FAILED`** | Add `max-w-full overflow-x-auto` (or responsive wrapping) on the Theme Studio pill tab-list wrapper |

---

## 4. Test-Script Defect Remediation Completed in Phase 11.7 (Non-Runtime)

- **`tests/e2e/phase11/theme-studio.spec.ts` (`FIXED AND VERIFIED`):** Fixed 3 test-only bugs caught by real Chromium (`dark`/`light` locator disambiguation with `.first()`, v2 `{ theme: ... }` envelope nesting for the `expression(alert(1))` rejection test, and `tessera-theme-studio-v2` localStorage key spelling). Re-run exited `0` (`6.3s`).
- **`playwright.config.ts` (`FIXED AND VERIFIED`):** Added optional `PLAYWRIGHT_EXECUTABLE_PATH` override (defaults to `undefined` in CI) so pre-installed Chromium rev `1247` can run local diagnostics cleanly.
