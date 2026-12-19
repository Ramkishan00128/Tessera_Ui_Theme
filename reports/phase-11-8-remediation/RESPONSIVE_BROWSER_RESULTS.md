# Responsive Browser Results — Tessera UI (Phase 11.8)

**Local Real-Browser Responsive Suite:** **`VERIFIED` (`4/4` Viewports Passing)**  
**Staging Responsive Suite (`BLK-01`):** **`BLOCKED`**

---

## 1. Playwright Responsive Matrix (`tests/e2e/phase11/responsive.spec.ts`)

Tightened document-level overflow check from `<= innerWidth + 1` to strict `<= innerWidth`, and added explicit Theme Studio `.ts-tabs-list.ts-tabs-list--pill` checks distinguishing internal scrolling (`overflowX: auto`) from document overflow, unclipped `:focus-visible` indicator verification via `ArrowRight`, `aria-selected="true"` updates, and `toBeInViewport()` reachability across all 3 tabs.

| Viewport | Routes Tested | `documentElement.scrollWidth` | `.ts-tabs-list` Width / Right | Internal Scroll (`clientWidth` / `scrollWidth`) | Result | Duration |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **`1440×900` (desktop)** | Overview, Components, Playground, Theme Studio | `1440px` (`0px` overflow) | `404px` / `462px` | `402px` / `402px` (`overflowX: auto`) | **`PASS`** | `3.5s` |
| **`1024×768` (compact-desktop)** | Overview, Components, Playground, Theme Studio | `1024px` (`0px` overflow) | `404px` / `462px` | `402px` / `402px` (`overflowX: auto`) | **`PASS`** | `3.2s` |
| **`768×1024` (tablet)** | Overview, Components, Playground, Theme Studio | `768px` (`0px` overflow) | `404px` / `462px` | `402px` / `402px` (`overflowX: auto`) | **`PASS`** | `2.9s` |
| **`390×844` (mobile)** | Overview, Components, Playground, Theme Studio | **`390px` (`0px` overflow)** | **`290px` / `340px`** | **`288px` / `402px` (`overflowX: auto`)** | **`PASS`** | `2.8s` |

*(Baseline `390×844` before Phase 11.8 failed with `scrollWidth=454px` (`+64px` overflow) and `.ts-tabs-list` `right: 454px`.)*

---

## 2. Visual Screenshot Inspection (`390×844`)

Inspected `evidence/after-theme-studio-390x844-tabs.png` captured directly from real Chromium:

- Header, mobile menu trigger, Search button, theme toggle, Ecosystem sub-nav, and Theme Studio playground fit cleanly within `390px` with zero horizontal clipping of the viewport.
- Pill tabs (`Actions & Forms`, `Surfaces & Overlays`, scrolling smoothly to `Data & Charts`) render cleanly inside their rounded muted container with the active pill surface clearly visible.
- **Minor unrelated visual observations (`P3` cosmetic — left untouched per rule 7):**
  - Inside `ThemePlaygroundPanel.tsx` header (`154–160`), `<Text role="label">` and `<Text role="caption">` render adjacent inline (`"Live Component PlaygroundInteractive preview..."`) without a line break/gap.
  - The sample input value `"Semantic border & focus test"` slightly clips inside `max-w-52` on narrow phones.

Neither observation causes overflow or accessibility failure; noted for future polish outside Phase 11.8 scope.
