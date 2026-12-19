# Documentation Accessibility Report — WCAG & ARIA Audit

---

## 1. Structural & Keyboard Compliance

| Area | Implemented Accessibility Control |
| :--- | :--- |
| **Skip Link** | Top-of-DOM `Skip to main content` link targeting `#docs-main-content` (`tabIndex={-1}`). |
| **Landmark Hygiene** | Single top `<header>`, scoped `<nav>` landmarks (`Main documentation navigation`, `Ecosystem and Studios navigation`, `Getting Started Topics`, `Component Registry Catalog`), `<aside>` sidebars, and non-nested main regions. |
| **Keyboard Search (`⌘K` / `Ctrl+K`)** | Global `window` listener ignores active editable inputs except explicit Escape; dialog enforces `role="dialog"` + `aria-modal="true"`, focuses search `<input>` on open, supports `ArrowDown` / `ArrowUp` / `Enter` / `Escape` navigation, `role="listbox"` + `role="option"` + `aria-selected`, and backdrop click close. |
| **Interactive Controls** | Native `<button type="button">` and labeled `<select>`/`<input>` controls everywhere; active tabs expose `aria-current="page"` or `aria-pressed`; mobile menu toggle exposes `aria-expanded` & dynamic `aria-label`. |
| **Color & Contrast** | All docs UI surfaces, badges, tables, and focus outlines inherit semantic OKLCH `--ts-*` tokens; `high-contrast` and `modern-dark`/`modern-light` themes remain WCAG AA/AAA verified. |
| **Motion Safety** | Respects `prefers-reduced-motion` through `@tessera-ui/motion` and avoids auto-playing motion loops in docs chrome. |

---

## 2. Automated `vitest-axe` Verification

- `tests/integration/docs-portal.test.tsx` executes `await axe(container)` on both the initial **Overview** view and after navigating across **Guides**, **Components**, **Playground** (including live JSX syntax error alert state + recovery), **Ecosystem** (**API Reference**, **Registry (113)**, **Theme Studio**, **Motion Playground**), and the **⌘K Search Modal** → **0 axe violations** reported.
- `tests/accessibility/a11y.test.tsx` (**4/4 tests passing**) verifies underlying interactive primitives.
