# Accessibility Strategy — Tessera UI

Accessibility in Tessera UI is not a post-hoc audit checklist; it is **structurally enforced at the primitive and CI pipeline layers**. Every interactive component builds on `@tessera-ui/primitives` and must satisfy **WAI-ARIA Authoring Practices Guide (APG) 1.2** and **WCAG 2.2 AA** before reaching `stable` status.

---

## 1. Primitive-Level Enforcement (`@tessera-ui/primitives`)

Styled components in `@tessera-ui/components` are prohibited from re-implementing focus traps, ARIA state wiring, or keyboard handlers ad hoc. Instead, `@tessera-ui/primitives` encapsulates six foundational subsystems:

1. **`FocusScope` (Focus Trapping & Restoration):**
   - Traps `Tab` / `Shift+Tab` inside modal overlays (`Dialog`, `AlertDialog`, `Drawer`).
   - Supports `initialFocus` ref targeting and automatically restores focus to the exact trigger element upon unmount—even if the trigger was temporarily obscured.
   - Marks background siblings inert (`inert` attribute + `aria-hidden="true"` fallback) while modal overlays are open.
2. **`RovingFocusGroup` (Composite Keyboard Navigation):**
   - Implements single-tab-stop roving `tabIndex={0 | -1}` for `Tabs`, `RadioGroup`, `Menu`, `Toolbar`, `Dock`, and `DataTable` headers.
   - Supports horizontal, vertical, and 2D grid orientation, wrapping (`loop`), Home/End jumps, and RTL reversal (`dir="rtl"`).
3. **`DismissableLayer` (Predictable Layer Stacking):**
   - Manages nested overlay stacks (e.g., a `Select` dropdown inside a `Dialog`).
   - Pressing `Escape` or clicking outside dismisses **only the topmost layer**, never collapsing parent dialogs underneath.
4. **`Typeahead` & `Listbox` Engine:**
   - Buffered character matching (`"pr"` jumps to `"Profile"`) in `Select`, `DropdownMenu`, and `Command` without requiring mouse hover.
5. **`LiveRegion` (`@tessera-ui/primitives/feedback`):**
   - Singleton polite/assertive ARIA live announcer (`role="status"` / `role="alert"`) used by `Toast`, `DataTable` sort/filter updates, and async validation errors.
6. **`VisuallyHidden` & Accessible Icon Contracts:**
   - Kinetic components (such as `KineticText` splitting characters into animated `<span>`s) wrap animated fragments in `aria-hidden="true"` and render one clean `<VisuallyHidden>` text node so screen readers announce natural prose rather than letter-by-letter stutter.

---

## 2. Keyboard Navigation Contract Matrix

| Component | `Tab` / `Shift+Tab` | Arrow Keys | `Enter` / `Space` | `Escape` | `Home` / `End` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Button** | Focus control | — | Activate | — | — |
| **Dialog / Drawer** | Cycles inside trap | — | Activates focused control | Closes topmost layer | — |
| **Tabs** | Moves into/out of tablist | Prev/Next tab (`auto` or `manual`) | Activates (manual mode) | — | First / Last tab |
| **Select / Menu** | Closes & advances (Select) | Prev/Next item (`Up/Down`) | Opens / Selects item | Closes & restores trigger | First / Last item |
| **CommandPalette** | Moves input <-> actions | Navigates filtered results | Executes command | Clears query or closes | First / Last result |
| **Switch / Checkbox** | Focus control | — | Toggles checked state | — | — |
| **RadioGroup** | Moves into/out of group | Selects prev/next radio | Selects (Space) | — | First / Last radio |
| **Slider** | Focus thumb | Step +/- (`Shift` = 10x step) | — | — | Min / Max value |
| **Accordion** | Moves between headers | `Up/Down` between headers | Toggles section | — | First / Last header |

---

## 3. Runtime Dev-Mode Diagnostics

When `process.env.NODE_ENV !== 'production'`, primitives execute lightweight invariant checks:
- **Missing Dialog Label:** Logs actionable error if `<DialogContent>` renders without `<DialogTitle>` or `aria-label`/`aria-labelledby`.
- **Unlabeled Icon Button:** Warns if `<IconButton>` renders without `aria-label` or `aria-labelledby`.
- **Nested Interactive Elements:** Detects `<button>` inside `<button>` or `<a>` inside `<button>` (including via `asChild`) and warns before hydration issues occur.
- **Invalid Contrast Alert (Tokens Build):** `@tessera-ui/tokens` fails the build if any semantic `--ts-ink-*` on `--ts-bg-*` pairing falls below WCAG AA (`4.5:1`).

---

## 4. Visual, Cognitive & Forced-Colors Accessibility

- **Focus Indicators:** All interactive controls render a dual-ring focus indicator (`2px` `--ts-focus-ring` offset `2px` from the control edge) visible exclusively on keyboard navigation (`:focus-visible`), never suppressed with `outline: none`.
- **Windows High Contrast (`forced-colors: active`):** All borders, active tab indicators, switches, and checkboxes include explicit `1px solid transparent` / `currentColor` rules so states remain legible when OS forced colors strip background fills.
- **Hit Target Sizing:** Default `comfortable` density guarantees `>= 36px`–`40px` control heights and `>= 44x44px` effective pointer targets on touch devices via CSS hit-area expansion (`::after` pseudo-hitbox where needed).
- **Motion Sensitivity:** Respects OS `prefers-reduced-motion: reduce` across both Tier 1 CSS and Tier 2 physics adapters.

---

## 5. Automated CI Accessibility Gate

No component transitions from `beta` to `stable` in `@tessera-ui/registry` without passing:
1. **Unit A11y Checks:** `vitest-axe` across all component variants (default, disabled, error, open, loading).
2. **Real Browser Keyboard E2E:** Playwright tests driving every component **exclusively via keyboard** (zero mouse clicks) and verifying `document.activeElement` at every step.
3. **Playwright `axe-core` Full-Page Scan:** Testing light, dark, and `high-contrast` themes plus `forcedColors: 'active'` emulation.
