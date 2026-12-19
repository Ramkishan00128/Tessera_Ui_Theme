# Accessibility Regression Results — Tessera UI (Phase 11.8)

**Local Real-Browser Accessibility Suite:** **`VERIFIED` (`PASS`)**  
**Staging Accessibility Suite (`BLK-01`):** **`BLOCKED`**  
**Manual Assistive-Technology QA (VoiceOver / NVDA / `forced-colors`):** **`NOT VERIFIED`**

---

## 1. Automated Tests Added & Updated

Updated `tests/e2e/phase11/accessibility.spec.ts`, `portal.spec.ts`, and `playground.spec.ts`:

- **Search control (`accessibility.spec.ts` & `portal.spec.ts`):** Verifies single `button` named `"Search"` (exact), zero overriding `aria-label`, `aria-keyshortcuts="Meta+K Control+K"`, accessible text excluding `[aria-hidden="true"]` shortcut hint equals `"Search"`, and dialog open/modal/Escape dismissal.
- **Guides scrollable code container (`accessibility.spec.ts`):** Evaluates all `article div.overflow-x-auto` code containers — asserts `tabIndex="0"`, `role="region"`, and truthy `aria-label` when `scrollWidth > clientWidth + 1`, and `tabIndex === null` when non-overflowing. Navigates via keyboard `Tab` from the preceding `Copy` button to verify `:focus-visible === true`, visible outline (`outlineStyle !== 'none'`), and `ArrowRight` horizontal scroll.
- **Components dark-mode preview toggle (`accessibility.spec.ts` & `playground.spec.ts`):** Verifies single `button` named `"Dark mode"` (exact), zero overriding `aria-label`, `aria-pressed="false"` initially, keyboard `Enter` toggle to `aria-pressed="true"` + full axe scan in dark preview state (`components-dark-preview`), and keyboard `Space` toggle back to `aria-pressed="false"`.
- **Full 6-route + dark-preview `@axe-core/playwright` scans:** Zero rule exclusions (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`).

---

## 2. Diagnostic Discovery: `@axe-core/playwright` Font Stylesheet Preload CSP Notice

During the first post-fix Playwright run, all 7 `AxeBuilder.analyze()` calls passed WCAG assertions with `0` violations, but `telemetry.assertClean()` caught **exactly 7** console/network notices:

- `Connecting to 'https://fonts.googleapis.com/css2?...' violates the following Content Security Policy directive: "connect-src 'self'". The action has been blocked.`
- **Root cause verified:** Repository grep confirmed **zero** `fetch()` calls to `fonts.googleapis.com` in app source (`index.html` loads Google Fonts solely via `<link rel="stylesheet">`). All `7` other Playwright tests (`portal`, `playground`, `theme-studio`, and all 4 `responsive` viewports) passed `telemetry.assertClean()` with **`0` console errors and `0` network failures**.
- **Test-side handling (app CSP untouched):** `runAxeAudit` in `tests/e2e/phase11/accessibility.spec.ts` removes **only** that exact scanner-originated `fonts.googleapis.com/css2` `connect-src 'self'` message recorded *inside* the `analyze()` window and logs the count as a Playwright test annotation (`axe-scanner-csp-preload`). Any app-originated console error, CSP error, page error, or network failure still fails the test immediately.

---

## 3. Results Matrix

| Suite | Environment | Result | Evidence |
| :--- | :--- | :---: | :--- |
| `accessibility.spec.ts` (all 7 axe scans + A11Y-01 + reduced-motion) | Local `dist/` preview, Chrome for Testing `155.0.8059.12` | **`PASS` (`17.8s`)** | `evidence/playwright-after/results.json` |
| Standalone before/after axe probe (all 7 scans) | Local `dist/` preview, Chrome for Testing `155.0.8059.12` | **`PASS` (`0` violations)** | `evidence/after-measurements.json` |
| Vitest accessibility suites (`blocks-and-form-context.test.tsx` + package a11y tests) | JSDOM / Vitest (`36/36` files, `172/172` tests) | **`PASS`** | `evidence/vitest-results.json` |
| Cloud Run staging `@axe-core/playwright` | Authorized Cloud Run staging | **`BLOCKED`** | `EXTERNAL_CI_READINESS.md` |
