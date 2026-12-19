# Accessibility Audit Report — Tessera UI

**Audit Scope:** Primitives (`@tessera-ui/primitives`), Styled Components (`@tessera-ui/components`), Themes & High-Contrast Mode (`@tessera-ui/themes` / `@tessera-ui/tokens`), Documentation Portal (`src/`), and Keyboard/Focus/Contrast contracts.

---

## 1. Automated Accessibility Gates (**Verified** in Vitest + JSDOM + `vitest-axe`)

| Check | Coverage | Result |
| :--- | :--- | :--- |
| **`tests/accessibility/a11y.test.tsx`** | High-contrast theme (`dark` + `light`), Card, Button, Badge, Tabs, Accordion, Checkbox (`aria-checked="mixed"`), RadioGroup, Switch, Combobox (`aria-autocomplete="list"`), Dialog (`aria-modal="true"`), FocusScope (`Tab`/`Shift+Tab`), DismissableLayer (`Escape`), and WCAG primary contrast (`>= 10:1` high-contrast). | **Verified** (`0` `axe-core` violations across 4 test suites). |
| **`tests/integration/docs-portal.test.tsx`** | Full docs portal navigation across Overview & Ecosystem (`axe(container)` run at boot and after full route traversal), `Skip to main content` link, landmark `<nav>` / `<main>` / `<article>`, search modal keyboard navigation (`ArrowUp`/`ArrowDown`/`Enter`/`Escape`), ARIA current & pressed states. | **Verified** (`0` `axe-core` violations). |
| **`tests/integration/theme-studio.test.tsx`** | Theme Studio WCAG contrast ratio panel and accessible section navigation. | **Verified** (`0` violations). |
| **`packages/primitives/tests/primitives.test.tsx`** | Keyboard arrow, `Home`/`End`, RTL navigation (`RovingFocusGroup`), FocusScope trap & focus restore, screen-reader `LiveRegion` / `VisuallyHidden` announcements, Dialog/Popover/Tooltip/Menu/Select/Combobox keyboard contracts. | **Verified** (`15/15` tests passed with zero React `act(...)` warnings after Phase 11 fix). |
| **`packages/themes/tests/themes.test.ts`** | Programmatic WCAG AA/AAA token pair audit (`validateContrastPairs`) across all built-in presets in both `light` and `dark` color schemes. | **Verified** (`7/7` tests passed). |

---

## 2. Phase 11 Remediation Details

1. **`RovingFocusGroup` Timing Fix (`packages/primitives/src/roving-focus.tsx`)**:
   - **Issue:** `syncFallback()` previously scheduled `setFallbackFirstId` inside `queueMicrotask(...)`, triggering React Testing Library `act(...)` warnings and delaying fallback tab-stop registration by one microtask.
   - **Fix:** Removed `queueMicrotask` and guarded synchronous fallback updates with `mountedRef` inside `useIsomorphicLayoutEffect`, ensuring `tabIndex={0}` converges immediately before paint with zero warnings.
2. **Aria Live Regions for Lazy Routes (`src/App.tsx`)**:
   - Added `SectionLoadingFallback` with `role="status"` and `aria-live="polite"` for lazy-loaded views so route transitions remain announceable while chunks fetch.

---

## 3. Manual Screen-Reader & Browser Checks (**Not verified**)

- **VoiceOver / NVDA / JAWS & Forced-Colors Browser Testing:** **Not verified** in this container environment due to absence of GUI browser binaries and native assistive technology runtimes. Semantic roles, labels, focus order, contrast math, and keyboard handlers are verified programmatically via `vitest-axe` and DOM tests.
