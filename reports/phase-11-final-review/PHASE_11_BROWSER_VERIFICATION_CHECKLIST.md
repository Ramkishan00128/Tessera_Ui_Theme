# Phase 11 Browser Verification Checklist — Tessera UI

**Execution Prerequisite:** Because headless Chromium, Playwright, and Lighthouse are unavailable in the current container (`NOT VERIFIED — Chromium unavailable in the execution environment.`), run every step below in a Chromium-enabled local or CI staging environment against the production build (`npm run build && npm run preview` or deployed staging URL) before final release approval.

---

## 1. Environment Boot & Baseline Checks

- [ ] Serve production root docs cleanly (`npx vite preview --port 4173 --strictPort`) OR deploy `dist/` + `_headers` + `health.json` to staging origin.
- [ ] Confirm `/health.json` returns HTTP `200`, `Content-Type: application/json`, and `{"status":"ok","service":"tessera-ui-docs","version":"0.1.0"}`.
- [ ] Confirm response HTTP headers match `/public/_headers` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`, immutable cache on `/assets/*`).
- [ ] Confirm `dist/index.html` and `apps/docs/dist/index.html` load initial `8` JS chunks (`~200.7 KB` gzip) without pulling `docs-api-json`, `docs-registry-json`, `PlaygroundEngine`, `ThemeStudio`, or `motion-vendor` until route navigation.

---

## 2. Core Web Vitals & Lighthouse Telemetry

Run Lighthouse (`lighthouse <URL> --preset=desktop --output=json,html` and mobile mode) and record measured values:

| Route / View | Performance Score | Accessibility Score | Best Practices Score | SEO Score | LCP | INP | CLS |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` (Overview) | `>= 90` | `100` | `>= 95` | `>= 95` | `< 2.5s` | `< 200ms` | `< 0.1` |
| Components Catalog | `>= 90` | `100` | `>= 95` | — | `< 2.5s` | `< 200ms` | `< 0.1` |
| Interactive Playground | `>= 85` | `100` | `>= 95` | — | `< 2.5s` | `< 200ms` | `< 0.1` |
| Theme Studio | `>= 85` | `100` | `>= 95` | — | `< 2.5s` | `< 200ms` | `< 0.1` |

- [ ] Verify network waterfall confirms lazy JSON chunks (`docs-api-json`, `docs-registry-json`) load cleanly on navigation to `Ecosystem -> API Reference` and `Registry (113)` with no 404s.

---

## 3. Navigation, Routes & Interactive Flows

- [ ] Navigate top-level routes: `Overview`, `Guides`, `Components`, `Playground`, and `Ecosystem` sub-tabs (`API Reference`, `Registry (113)`, `Theme Studio`, `Motion Playground`, `Motion Catalog`).
- [ ] Open `SearchDialog` via header search button and `Cmd/Ctrl + K`; verify fuzzy filtering across 113 components and keyboard navigation (`ArrowDown`/`Enter`/`Escape`) + focus restoration on close.
- [ ] In `Playground`, switch across multiple presets (out of 76), toggle interactive prop controls, edit JSX live, and verify:
  - Valid JSX renders cleanly.
  - Malicious inputs (`<Button onClick="alert(1)">`, `<a href="javascript:alert(1)">`, `<div style={{"backgroundImage":"url(https://evil.example)"}}>`) display clean sandbox rejection messages with **zero** alert execution or console errors.

---

## 4. Theme Engine, Visual Directions & Responsive Viewports

- [ ] Toggle between **Light**, **Dark**, and **System** color schemes; confirm `<html data-color-scheme>` and `.dark` class update immediately across all panels without FOUC.
- [ ] Cycle through all 7 visual directions (`minimal`, `editorial`, `soft`, `futuristic`, `glass`, `luxury`, `expressive`) plus `high-contrast` and Studio presets in `Theme Studio`:
  - Check typography scale, radii, borders, shadows, blur (`glass`), and component contrast visually.
  - Export JSON/CSS/TS from Theme Studio, reload page, and confirm `localStorage` persistence restores valid custom theme state without corrupting defaults.
- [ ] Inspect responsive layouts at **`375x812`** (mobile), **`768x1024`** (tablet), and **`1440x900`** (desktop):
  - Verify zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`).
  - Verify mobile navigation drawer / menu opens, traps focus, and dismisses cleanly on `Escape` and backdrop click.

---

## 5. Motion Performance & `prefers-reduced-motion`

- [ ] Open `Motion Playground` and `Motion Catalog`:
  - Record Chrome DevTools Performance trace during `InteractiveGlassPanel`, `ParticleBurst`, `MagneticElement`, `MorphingContainer`, and `AnimatedBorder`; verify compositor frame rate stays smooth (`>= 55 FPS` target) with zero dropped rAF cleanup after switching routes.
- [ ] Emulate `prefers-reduced-motion: reduce` in DevTools Rendering panel:
  - Confirm `--ts-motion-duration-*` tokens collapse to `0ms` and entrance/hover/ambient animations respect reduced motion without broken layout states.

---

## 6. Live Browser Accessibility (`@axe-core/playwright` + Screen Reader + Forced Colors)

- [ ] Run automated `axe-core` scan across every primary route, open `Dialog`, `Drawer`, `Popover`, `DropdownMenu`, `Select`, `Combobox`, `Tabs`, `Accordion`, and `DataTable` sorted/selected states (**0 critical/serious violations**).
- [ ] Keyboard-only traversal (`Tab`, `Shift+Tab`, `Arrow*`, `Home`, `End`, `Enter`, `Space`, `Escape`): verify visible `:focus-visible` ring contrast and logical tab order on every control.
- [ ] Emulate CSS `forced-colors: active` (Windows High Contrast): verify focus rings (`Highlight`), borders (`ButtonText`), buttons, inputs, and dialogs remain legible.
- [ ] Verify screen reader announcements (VoiceOver / NVDA) for `Toast`, `LiveRegion`, `Dialog` title/description, and `Combobox` active option updates.

---

## 7. Console, CSP & Network Error Zero-Tolerance Gate

- [ ] Confirm browser DevTools Console has **0 JavaScript runtime errors**, **0 React hydration mismatches**, and **0 Content-Security-Policy violation reports** across all routes.
- [ ] Confirm Network panel has **0 failed (`>= 400`) requests** and external fonts only connect to approved Google Fonts origins (`fonts.googleapis.com` / `fonts.gstatic.com`).
