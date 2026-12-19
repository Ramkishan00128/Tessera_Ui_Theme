# Chromium Smoke Test Results — Tessera UI (Phase 11.8)

**Execution Scope:** Local pre-staging smoke test serving freshly built `dist/` (`http://127.0.0.1:4173`) — **does NOT substitute for authorized Cloud Run staging verification (`BLK-01`).**

---

## 1. Execution Summary

| Field | Value |
| :--- | :--- |
| Command | `PW_ALLOW_LOCALHOST=true PLAYWRIGHT_EXECUTABLE_PATH=/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell npx playwright test --config=playwright.config.ts` |
| Chromium Binary | `Google Chrome for Testing 155.0.8059.12` (revision `1247`) |
| Playwright Version | `@playwright/test@1.66.1` |
| Exit Code | **`0`** |
| Passed / Failed / Skipped / Blocked | **`8 passed / 0 failed / 0 skipped / 0 blocked (local)`** *(remote staging: **`BLOCKED`**)* |
| Total Duration | `48.0s` |
| Evidence Directory | `reports/phase-11-8-remediation/evidence/playwright-after/` |

---

## 2. Per-Test Results

| # | Spec File | Scenario | Duration | Result |
| :-: | :--- | :--- | :---: | :---: |
| 1 | `accessibility.spec.ts` | 6-route + dark-preview `@axe-core/playwright`, A11Y-01 regressions (Search, Dark mode, Guides scrollable code region), keyboard focus, SearchDialog modal, reduced motion | `17.8s` | **`PASS`** |
| 2 | `playground.spec.ts` | Preset switching, prop/code sync, viewport switcher, `Dark mode` toggle (`aria-pressed`), invalid JSX alert, real Chromium XSS sandbox payloads | `3.3s` | **`PASS`** |
| 3 | `portal.spec.ts` | Overview, Guides, Components (+ JS/TS & Props API), Playground, Ecosystem sub-tabs, Search dialog button (`"Search"`) & `Ctrl+K` | `6.0s` | **`PASS`** |
| 4 | `responsive.spec.ts` | `1440×900` (desktop) — 4 routes + pill tab-list check | `3.5s` | **`PASS`** |
| 5 | `responsive.spec.ts` | `1024×768` (compact-desktop) — 4 routes + pill tab-list check | `3.2s` | **`PASS`** |
| 6 | `responsive.spec.ts` | `768×1024` (tablet) — 4 routes + pill tab-list check | `2.9s` | **`PASS`** |
| 7 | `responsive.spec.ts` | `390×844` (mobile) — 4 routes + pill tab-list check (`0px` doc overflow) | `2.8s` | **`PASS`** |
| 8 | `theme-studio.spec.ts` | Built-in `Ocean` preset, dark/light toggle, Color Studio HEX + Undo/Redo, exports, unsafe import rejection, `Create Theme` & reload persistence | `5.5s` | **`PASS`** |

---

## 3. Iteration History (Transparent Record)

1. **Run 1 (`PW_EXIT=1`, `41.5s`):** Caught 2 test-script adjustments (`Search` wrapper `span` text assertion included `<kbd>⌘K</kbd>`, and programmatic `.focus()` after mouse click did not trigger `:focus-visible`). Real document overflow assertions on all 4 viewports already passed.
2. **Run 2 (`PW_EXIT=1`, `53.2s`):** `7/8` passed; all 7 axe scans passed with `0` violations; surfaced the 7 scanner-originated `@axe-core/playwright` Google Fonts preload `connect-src 'self'` console notices.
3. **Run 3 (`PW_EXIT=1`, `54.6s`):** `7/8` passed; surfaced the matching 7 scanner-originated `fonts.googleapis.com/css2` `reasonOrStatus: "csp"` entries in `networkFailures`.
4. **Run 4 (`PW_EXIT=0`, `48.0s`):** **`8/8` passed** cleanly with zero app console errors, zero page errors, zero app network failures, and zero unexpected external hosts.
