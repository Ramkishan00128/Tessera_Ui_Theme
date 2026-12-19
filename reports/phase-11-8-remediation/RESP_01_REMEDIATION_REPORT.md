# RESP-01 Remediation Report — Tessera UI (Phase 11.8)

**Defect ID:** `RESP-01`  
**Status:** **`FIXED AND VERIFIED` (Local Real-Browser Chromium)**  
**Staging Status:** **`BLOCKED`** *(awaiting authorized Cloud Run origin and GitHub Actions run)*

---

## 1. Root Cause Analysis (`evidence/baseline-measurements.json`)

At **`390×844`** on Theme Studio, real Chromium measured:

- **`document.documentElement.scrollWidth`:** **`454px`**
- **`window.innerWidth`:** **`390px`**
- **Document-level overflow:** **`+64px`**

Exact culprit element: **`div.ts-tabs-list.ts-tabs-list--pill`** inside `src/components/studio/ThemePlaygroundPanel.tsx:229`:

| Property | Baseline Value (`390×844`) | Effect |
| :--- | :--- | :--- |
| Parent width (`ThemeScope` inner container) | `290px` (`left: 50`, `right: 340`, `overflowX: visible`) | Available slot for tabs |
| `.ts-tabs-list` `display` / `flex-wrap` | `inline-flex` / `nowrap` | Keeps all 3 tabs on one row |
| `.ts-tabs-list` `max-width` | **`none`** | Unconstrained intrinsic width |
| `.ts-tabs-list` `width` / `right` | **`404px` / `454px`** | Exceeds viewport by **`+64px`** |
| `.ts-tabs-list` `overflow-x` | **`visible`** | Leaks intrinsic width to `documentElement` |
| Child tab widths (`white-space: nowrap`, `padding: 6px 12px`) | `"Actions & Forms"` (`127px`), `"Surfaces & Overlays"` (`150px`), `"Data & Charts"` (`109px`) + gaps/padding/border | Sum = `404px` |

*(The other elements with `right > 390` in the raw DOM scan belong to already-scrollable `overflow-x-auto` navigation bars — `Ecosystem` sub-nav and `Theme Studio Sections` — which do not expand `documentElement.scrollWidth`.)*

---

## 2. Responsive Strategy Chosen & Exact Changes

**Strategy:** Horizontal scrolling inside `.ts-tabs-list` (preserving single-row pill layout and sliding `tabIndicator` transform alignment without hiding controls or using page-level `overflow-x: hidden`).

1. **`packages/components/src/styles.css` (lines 579–650):**
   - Added to `.ts-tabs-list`:
     - `max-width: 100%;`
     - `overflow-x: auto;`
     - `overscroll-behavior-x: contain;`
     - `scrollbar-width: thin;`
   - Added to `.ts-tabs-trigger`:
     - `flex-shrink: 0;` (prevents label crushing/truncation)
     - `.ts-tabs-trigger:focus-visible { outline: 2px solid var(--ts-accent-solid); outline-offset: -2px; }` (keeps focus ring inset and **unclipped** inside scrollable container)
2. **`src/components/ThemeStudio.tsx` (line 510):**
   - Added `min-w-0` to the `ThemePlaygroundPanel` grid item container (`className="min-w-0 2xl:sticky 2xl:top-20 lg:col-span-2 2xl:col-span-1"`) so CSS Grid tracks shrink cleanly at narrow viewports.
3. Rebuilt `@tessera-ui/components` and root `dist/` so the updated stylesheet is bundled into production assets.

---

## 3. Before vs. After Browser Measurements

| Viewport | Metric | Baseline (Before) | After Fix | Delta |
| :--- | :--- | :---: | :---: | :---: |
| **`390×844` (mobile)** | `documentElement.scrollWidth` | **`454px`** | **`390px`** | **`-64px` (`0px` overflow)** |
| **`390×844` (mobile)** | `.ts-tabs-list` rendered width / right | `404px` / `454px` | **`290px` / `340px`** | Contained inside parent |
| **`390×844` (mobile)** | `.ts-tabs-list` internal `clientWidth` / `scrollWidth` | `402px` / `402px` (`overflowX: visible`) | **`288px` / `402px` (`overflowX: auto`)** | Intentionally scrollable internally |
| **`768×1024` (tablet)** | `documentElement.scrollWidth` | `768px` | **`768px`** | `0px` overflow |
| **`1024×768` (compact-desktop)** | `documentElement.scrollWidth` | `1024px` | **`1024px`** | `0px` overflow |
| **`1440×900` (desktop)** | `documentElement.scrollWidth` | `1440px` | **`1440px`** | `0px` overflow |

All three tabs (`Actions & Forms`, `Surfaces & Overlays`, `Data & Charts`) were verified reachable by both mouse and keyboard `ArrowRight`, with `aria-selected="true"` updates, unclipped `:focus-visible` outlines, and `toBeInViewport()` passing on `Data & Charts`.
