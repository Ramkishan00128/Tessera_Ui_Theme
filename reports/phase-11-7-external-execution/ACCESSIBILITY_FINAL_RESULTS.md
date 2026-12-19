# Accessibility Final Results — Tessera UI (Phase 11.7)

**Overall Classification:** **`FAILED` (Local Real-Browser `@axe-core/playwright` Scan Found `2` Distinct Serious WCAG 2.1 AA Rule Violations)** / **`BLOCKED` (Staging Browser & Manual Assistive-Technology Checks)**

---

## 1. JSDOM Automated Accessibility Coverage (`VERIFIED`)

Fresh Phase 11.7 `npx vitest run` (`36/36` files, `172/172` tests, `0` failed):
- **Representative Component Categories Covered:** Core primitives (`packages/primitives/tests/primitives.test.tsx`), Forms (`forms.test.tsx`), Navigation (`navigation.test.tsx`), Feedback & Layout (`feedback-layout.test.tsx`), Data display & visualization (`phase6-data.test.tsx`, `phase6-charts.test.tsx`), Advanced interactions (`phase6-interactions.test.tsx`), Signature motion (`phase6-signature.test.tsx`), and Blocks (`tests/accessibility/blocks-and-form-context.test.tsx`).
- **Previously Missing `RSK-01` Harnesses — All Passing (`3/3`, `0` violations):**
  - `AnalyticsBentoHarness` (`MetricCard` + `Badge` + `Card`, `modern-light`)
  - `AuthCardHarness` (`Card` + `FormField` + `Input` + `PasswordInput` + `Button`, `midnight` dark)
  - `FormField` + `useFormFieldContext` + `getFormFieldDescribedBy` ARIA wiring (`minimal`)
- **Coverage Honesty Statement:** Automated JSDOM tests cover representative components and harnesses — **not** every single one of the `113` registry entries individually inside a real browser.

---

## 2. Real Chromium `@axe-core/playwright` Scan Results (`dist/` Local Preview — `evidence/chromium-deep-diagnostic.log`)

Using `@axe-core/playwright@4.14.1` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`) in `Google Chrome for Testing 155.0.8059.12`:

| Route | Serious / Critical Violations | Exact Rule & Target Element |
| :--- | :---: | :--- |
| **Overview** | **`1` (`serious`)** | `label-content-name-mismatch` (`wcag21a`, `wcag253`): `button[aria-label="Search documentation"]` (`src/App.tsx:376`, visible text `"Search ⌘K"`) |
| **Guides** | **`2` (`serious`)** | `label-content-name-mismatch` (header Search button) + **`scrollable-region-focusable`** (`section:nth-child(1) ... .overflow-x-auto.p-3.5` code container lacks `tabIndex={0}`) |
| **Components** | **`2` (`serious`)** | `label-content-name-mismatch`: header Search button + **`button[aria-label="Switch preview to dark mode"]`** |
| **Playground** | **`1` (`serious`)** | `label-content-name-mismatch`: header Search button |
| **Registry (113)** | **`1` (`serious`)** | `label-content-name-mismatch`: header Search button |
| **Theme Studio** | **`1` (`serious`)** | `label-content-name-mismatch`: header Search button |

**Real-Browser Checks Passed:**
- Zero `color-contrast` violations detected across all 6 routes in light mode.
- Landmarks (`header`, skip link, `h1`), `Tab` focus traversal, and `SearchDialog` `aria-modal="true"` + `Escape` checks work in real Chromium.
- `emulateMedia({ reducedMotion: 'reduce' })` verified **`--ts-motion-duration-fast: 0s`** and **`--ts-motion-duration-slow: 0s`** (`window.matchMedia('(prefers-reduced-motion: reduce)').matches === true`).

*(Runtime source files in `src/` were NOT modified in Phase 11.7 per rule 15; minimal fix proposals are documented in `PLAYWRIGHT_EXECUTION_RESULTS.md`.)*

---

## 3. Staging & Manual Assistive-Technology Checks (`BLOCKED` / `NOT VERIFIED`)

- Live Cloud Run staging `@axe-core/playwright` run: **`BLOCKED`** (`BLK-01` / `BLK-03`).
- Screen-reader walkthroughs (VoiceOver / NVDA): **`NOT VERIFIED`**.
- OS High Contrast / CSS `forced-colors: active` visual rendering: **`NOT VERIFIED`**.
