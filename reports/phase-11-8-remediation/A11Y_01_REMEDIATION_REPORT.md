# A11Y-01 Remediation Report — Tessera UI (Phase 11.8)

**Defect ID:** `A11Y-01`  
**Status:** **`FIXED AND VERIFIED` (Local Real-Browser Chromium + `@axe-core/playwright`)**  
**Staging Status:** **`BLOCKED`** *(awaiting authorized Cloud Run origin and GitHub Actions run)*

---

## 1. Reproduced Baseline Defects (`evidence/baseline-measurements.json`)

| Sub-Issue | File & Line | Baseline Axe Rule (Impact) | Root Cause |
| :--- | :--- | :--- | :--- |
| **3.1 Search control** | `src/App.tsx:372-383` | `label-content-name-mismatch` (`serious`, WCAG 2.5.3) on **all 6 routes** | `aria-label="Search documentation"` overrode visible label `"Search ⌘K"`, so the accessible name did not contain the visible text string. |
| **3.2 Dark-mode preview toggle** | `src/docs/PlaygroundEngine.tsx:210-218` | `label-content-name-mismatch` (`serious`, WCAG 2.5.3) on **Components** | `aria-label="Switch preview to dark mode"` did not match visible text `"Light"` (and lacked `aria-pressed` toggle state). |
| **3.3 Guides code container** | `src/docs/CodeBlock.tsx:85, 167` | `scrollable-region-focusable` (`serious`, WCAG 2.1.1) on **Guides** | Overflowing `div.overflow-x-auto` code containers had no `tabIndex`, `role="region"`, or accessible name, preventing keyboard users from scrolling horizontally. |

---

## 2. Exact Minimal Source Changes

1. **`src/App.tsx` (lines 372–388):**
   - Removed conflicting `aria-label="Search documentation"`.
   - Added `aria-keyshortcuts="Meta+K Control+K"`.
   - Added `aria-hidden="true"` to `<SearchIcon>` and `<kbd>⌘K</kbd>`.
   - Used `<span className="sr-only sm:not-sr-only sm:inline whitespace-nowrap">Search</span>` so screen readers receive `"Search"` on both desktop and mobile while matching visible text verbatim on `>= sm`.

2. **`src/docs/PlaygroundEngine.tsx` (lines 209–227):**
   - Removed mismatched `aria-label`.
   - Added `aria-pressed={previewScheme === 'dark'}` to expose toggle state accurately.
   - Standardized visible text to constant `Dark mode` with active visual styling (`border-[var(--ts-accent-solid)] bg-[var(--ts-accent-soft)]`) when dark mode is enabled, matching sibling toolbar toggle controls (`Desktop`/`Tablet`/`Mobile`).
   - Added `aria-hidden="true"` to `<SunIcon>` and `<MoonIcon>`.

3. **`src/docs/CodeBlock.tsx` (lines 1–190):**
   - Added `useIsHorizontallyScrollable(ref, contentKey)` using `ResizeObserver` + `window.resize` (`el.scrollWidth > el.clientWidth + 1`).
   - Bound `tabIndex={isScrollable ? 0 : undefined}`, `role={isScrollable ? 'region' : undefined}`, and `aria-label={isScrollable ? ... : undefined}` on both `CodeBlock` (`${filename ?? language} code snippet`) and `CliCommandTabs` (`${pm} command`).
   - Added inset focus styling (`focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ts-accent-solid)]`).
   - Short, non-overflowing snippets receive **no** `tabIndex` (zero unnecessary tab stops).

---

## 3. Before vs. After Verification (`evidence/baseline-measurements.json` vs `evidence/after-measurements.json`)

| Route | Baseline Serious/Critical | After Remediation (All Violations) |
| :--- | :---: | :---: |
| **Overview** | `1` (`label-content-name-mismatch`) | **`0` (`0` total)** |
| **Guides** | `2` (`label-content-name-mismatch`, `scrollable-region-focusable`) | **`0` (`0` total)** |
| **Components (Light)** | `2` (`label-content-name-mismatch` ×2) | **`0` (`0` total)** |
| **Components (Dark preview)** | *(Not scanned in baseline)* | **`0` (`0` total)** |
| **Playground** | `1` (`label-content-name-mismatch`) | **`0` (`0` total)** |
| **Registry (113)** | `1` (`label-content-name-mismatch`) | **`0` (`0` total)** |
| **Theme Studio** | `1` (`label-content-name-mismatch`) | **`0` (`0` total)** |

**Verified Guides Code Block Keyboard Focusability (`1440×900`):**
- Overflowing block (`scrollWidth: 870`, `clientWidth: 852`): `tabIndex="0"`, `role="region"`, `aria-label="bash code snippet"`, `:focus-visible` verified via real `Tab` press, `ArrowRight` scroll verified.
- Non-overflowing block (`scrollWidth: 852`, `clientWidth: 852`): `tabIndex=null`, `role=null`, `aria-label=null` (no redundant tab stop).

**Zero Axe Exclusions Used:** All 7 scans ran unmodified `wcag2a`, `wcag2aa`, `wcag21a`, and `wcag21aa` rule sets.
