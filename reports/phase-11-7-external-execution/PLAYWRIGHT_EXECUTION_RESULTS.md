# Playwright Execution Results — Tessera UI (Phase 11.7)

**External Staging Gate (`BLK-01`):** **`BLOCKED`** *(GitHub Actions workflow `.github/workflows/phase-11-browser-verification.yml` could not be dispatched — no `.git` repo, no `gh` CLI, and no `200 OK` authorized Cloud Run staging URL)*  
**Local Pre-Staging Chromium Smoke Run (`dist/` preview):** **`PARTIALLY VERIFIED` (`6/8` passed, `2/8` caught genuine product defects in `src/`)** — *does NOT clear `BLK-01` staging acceptance*

---

## 1. Execution Metadata

| Field | External Staging (`BLK-01`) | Local Pre-Staging Chromium Smoke (`dist/`) |
| :--- | :--- | :--- |
| Workflow / Command | `.github/workflows/phase-11-browser-verification.yml` | `PW_ALLOW_LOCALHOST=true PLAYWRIGHT_EXECUTABLE_PATH=.../chrome-headless-shell npx playwright test --config=playwright.config.ts` |
| GitHub Actions Run ID | **N/A (`BLOCKED` — no `gh` / `.git`)** | Local container execution |
| Commit SHA | **Unavailable (not a git repo)** | Local workspace snapshot |
| Target Origin | Cloud Run staging (**blocked: `302` / `404`**) | `http://127.0.0.1:4173` (`vite preview` serving production `dist/`) |
| OS / Node / Playwright | N/A | Linux x86_64 / Node `v22.24.0` / `@playwright/test@1.66.1` |
| Chromium Binary | N/A | **`Google Chrome for Testing 155.0.8059.12`** (rev `1247`) |
| Execution Timestamp | Not executed | `2026-12-19T06:31Z` (initial) & `06:35Z` (`theme-studio` re-run) |
| Exit Code | N/A (`BLOCKED`) | Initial: `1` (`5 passed, 3 failed`); `theme-studio` re-run: `0` (`1 passed`) |

---

## 2. Test-by-Test Results (Local Pre-Staging Chromium Smoke)

| Spec File | Scenario | Duration | Result | Telemetry & Notes |
| :--- | :--- | :---: | :---: | :--- |
| `portal.spec.ts` | Overview, Guides, Components (+ JS/TS, Props API), Playground, Ecosystem tabs (`API Reference`, `Registry (113)`, `Theme Studio`, `Motion Playground`, `Motion Catalog`), `SearchDialog` (`Ctrl+K` -> `Accordion`) | `7,083 ms` | **PASS** | `0` console errors, `0` page errors, `0` network failures, font hosts only (`fonts.googleapis.com`, `fonts.gstatic.com`) |
| `playground.spec.ts` | Preset switching, prop editing, JSX sync, viewport switcher (`375px`/`768px`/`100%`), theme toggle, `<UnclosedComponent` error alert, **real Chromium XSS sandbox payload checks** | `3,784 ms` | **PASS** | `0` console/page/network errors; zero XSS execution / dialogs |
| `theme-studio.spec.ts` | Built-in `Ocean` preset, dark/light toggle, Color Studio HEX edit + `Undo`/`Redo`, CSS/TS/JSON export, malformed JSON & `expression(alert(1))` schema rejection, valid import round-trip, `Create Theme` & `page.reload()` persistence | `6.3 s` | **PASS (after 3 test-script fixes)** | Fixed test-only bugs: disambiguated global vs preview `dark`/`light` toggle, nested unsafe CSS payload inside v2 `{ theme: ... }` envelope, and corrected localStorage key to `tessera-theme-studio-v2`. `0` console/page/network errors |
| `responsive.spec.ts` | `1440×900` (desktop) — 4 routes | `3,121 ms` | **PASS** | `0` horizontal overflow, `0` errors |
| `responsive.spec.ts` | `1024×768` (compact-desktop) — 4 routes | `2,601 ms` | **PASS** | `0` horizontal overflow, `0` errors |
| `responsive.spec.ts` | `768×1024` (tablet) — 4 routes | `2,886 ms` | **PASS** | `0` horizontal overflow, `0` errors |
| `responsive.spec.ts` | `390×844` (mobile) — 4 routes | `2,423 ms` | **FAIL (Product Defect `RESP-01`)** | Overview, Components, Playground passed; **Theme Studio overflowed (`scrollWidth=454`, `innerWidth=390`, `+64px`)** due to `div.ts-tabs-list.ts-tabs-list--pill` (`width: 404px`, `right: 454px`) |
| `accessibility.spec.ts` | `@axe-core/playwright` WCAG 2.1 AA across 6 routes, `Tab` focus, `SearchDialog` `aria-modal`+`Escape`, `reducedMotion: 'reduce'` | `2,802 ms` | **FAIL (Product Defect `A11Y-01`)** | Flagged `label-content-name-mismatch` (`serious`) on `button[aria-label="Search documentation"]` (`src/App.tsx:376`) and `Switch preview to dark mode` (Components), plus `scrollable-region-focusable` (`serious`) on Guides code block |

---

## 3. Minimal Proposed Fixes (Held Pending Maintainer Approval — Zero Runtime Source Changes Made)

1. **`src/App.tsx:380` (`A11Y-01`):** Mark shortcut `<kbd aria-hidden="true">⌘K</kbd>` and align `aria-label` with visible text (`Search`), or omit overriding `aria-label` when visible text is rendered.
2. **Components preview toggle & Guides `CodeBlock` (`A11Y-01`):** Align accessible name with visible text on `button[aria-label="Switch preview to dark mode"]`, and add `tabIndex={0}` (with an accessible label/region role if desired) to scrollable `overflow-x-auto` code blocks.
3. **Theme Studio `Real-Time Component Playground` (`RESP-01`):** Add `max-w-full overflow-x-auto` (or responsive wrapping) on the `div.ts-tabs-list.ts-tabs-list--pill` wrapper so `390×844` mobile does not exceed `innerWidth`.

---

## 4. Saved Local Artifacts (`reports/phase-11-7-external-execution/evidence/playwright-local/`)

- `junit.xml`, `results.json` (initial 8-test run)
- `logs/*.telemetry.json` (all 6 passed tests showing `0` errors & font-only external hosts)
- `screenshots/*.png` (`15` full-page viewport screenshots captured across `1440×900`, `1024×768`, `768×1024`, and `390×844`)
- `report/` (Playwright HTML report)
- `../chromium-deep-diagnostic.log` (all-6-route `axe-core` scan + reduced-motion + exact DOM overflow offenders)
