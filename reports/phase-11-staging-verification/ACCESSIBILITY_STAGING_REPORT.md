# Accessibility Staging Report — Tessera UI (Phase 11.5)

**Overall Classification:** **`PARTIALLY VERIFIED`** *(Automated JSDOM `vitest-axe` audits, keyboard state machines, ARIA role/state assertions, reduced-motion tokens, and OKLCH WCAG AA/AAA contrast math pass across all 10 component categories; live browser visual focus geometry, pointer/canvas interactions, native screen-reader output, and 3 untested registry entries remain unverified)*

---

## 1. Execution Summary (Phase 11.5 Fresh Run + Audit)

- **Fresh JSDOM Run (`npx vitest run` -> `evidence/vitest-results.json`):** `35/35` test files (`169/169` tests) passed, including **`16` `vitest-axe` `axe(container)` assertions** across 11 component/integration/accessibility suites (`0` `axe-core` violations reported).
- **Important Caveat:** Passing `vitest-axe` in JSDOM does **not** prove accessibility across all `113` registry entries or live browser rendering. JSDOM lacks real CSS layout geometry, computed color cascade in complex selectors, pointer/scroll viewport behavior, and native assistive-tech tree exposure.

---

## 2. Category-by-Category Coverage & Test Matrix

| Category (per Section 5) | Components Tested in Vitest + `vitest-axe` (`VERIFIED` in JSDOM) | Components / Entries NOT Tested or Partially Covered | Real Browser / SR Status |
| :--- | :--- | :--- | :--- |
| **Core Primitives & Core UI** | `FocusScope`, `DismissableLayer`, `RovingFocusGroup`, `Slot`, `Presence`, `VisuallyHidden`, `LiveRegion`, `Button`, `IconButton`, `Badge`, `Avatar`, `Separator`, `Skeleton`, `Spinner`, `Progress`, `Tooltip`, `Typography` (`Text`, `Heading`, `Code`, `Numeric`, `Kbd`, `Blockquote`), `Card` | Non-UI core utility packages (`hooks`, `utils`, `core`, `icons` tested via unit suites without `axe`) | Browser focus-visible geometry **`BLOCKED`** |
| **Forms** | `Input`, `Textarea`, `Label`, `Checkbox`, `RadioGroup`, `Switch`, `Select`, `Combobox`, `SearchInput`, `PasswordInput`, `InputOTP`, `Slider`, `DatePicker`/`Calendar`, `FormField`/`RhfFormField`, `FileUpload` (`15` components) | `FormContext` (`FormProvider`/`useFormContext` — registry entry `incomplete`, no dedicated `axe` harness) | Browser validation announcements & slider drag **`BLOCKED`** |
| **Navigation** | `Tabs`, `Breadcrumb`, `Pagination`, `NavigationMenu`/`MorphingMenu`/`MobileNav`, `Sidebar`, `Navbar`, `Menubar`, `CommandPalette`/`CommandDialog`, `DropdownMenu`, `ContextMenu` (`10` components) | Submenu hover delays & real viewport collision shifts | Browser keyboard traversal **`BLOCKED`** |
| **Feedback** | `Dialog`, `AlertDialog`, `Drawer`, `Popover`, `Toast`/`ToastProvider`, `Notification`/`NotificationCenter`, `Alert`, `EmptyState`, `LoadingState`, `ErrorState` (`10` entries) | Live toast timer hover/focus pause in real browser | Live region SR output **`NOT VERIFIED`** |
| **Layout** | `Container`, `Stack` (`HStack`/`VStack`/`Box`), `Grid`, `Flex`/`Spacer`, `AspectRatio`, `ResizablePanels`, `ScrollArea`, `Collapsible`, `Accordion` (`9` components) | Responsive breakpoint reflow (`390px`–`1440px`) | Visual layout/reflow **`BLOCKED`** |
| **Data Display** | `DataTable`, `DataGrid`, `VirtualizedList`, `InfiniteScroll`, `TreeView` (`5` components across `4` entries) | Virtualized scroll viewport keyboard sync under real scroll height | Live DOM virtualization **`BLOCKED`** |
| **Data Visualization** | `Chart`, `LineChart`, `AreaChart`, `BarChart`, `PieChart`, `DonutChart`, `Sparkline`, `MetricCard` (`8` components, HTML table toggles) | Real SVG bounding-box & tooltip overlap at mobile widths | Browser SVG inspection **`BLOCKED`** |
| **Advanced Interactions** | `DragAndDrop`/`SortableList`, `KanbanBoard`, `CommandCenter`, `MultiStepWizard`, `Timeline`, `FileManager`, `MultiSelect`, `AdvancedCombobox`, `NestedNavigation`, `SplitView`, `ComparisonSlider` (`10` entries) | Real pointer drag gestures (`KanbanBoard`, `ComparisonSlider`) | Real drag & SR live region **`BLOCKED`** |
| **Signature Animations** | `SpotlightCard`, `MagneticButton`, `AnimatedGradientBorder`, `InteractiveGlassPanel`, `MorphingContainer`, `AnimatedText`, `ScrollStorytelling`, `InteractiveBackground`, `ParticleCanvas`, `PerspectiveCard`, `AnimatedNavIndicator` (`11` components) | `ParticleCanvas` HTML5 2D canvas draws skipped in JSDOM (`getContext()` stub warning) | Compositor FPS & reduced motion **`BLOCKED`** |
| **Dashboard Components & Blocks** | `MetricCard`, `Sparkline` (`2` dashboard entries tested in `phase6-charts.test.tsx`) | **`Analytics Bento Block` & `Auth Card Block` (`blocks` category, `2` items)** have zero dedicated `axe()` tests | Untested in `axe` (**Gap**) |

---

## 3. Interaction & WCAG Checklist (Sections 5.1–5.10)

| Requirement | JSDOM Evidence | Live Browser / Assistive Status | Classification |
| :--- | :--- | :--- | :--- |
| 1. Keyboard navigation (`Tab`, Arrows, `Home`/`End`, `Enter`/`Space`, `Escape`, RTL) | Verified in `primitives.test.tsx` (`15/15`), `navigation.test.tsx`, `forms.test.tsx`, `a11y.test.tsx` | Live browser traversal not run | **`PARTIALLY VERIFIED`** |
| 2. Visible `:focus-visible` indicators | Token `--ts-focus-ring` / `--ts-focus-ring-shadow` present in `styles.css` & `themes` | Visual contrast & outline offset in Chrome not inspected | **`PARTIALLY VERIFIED`** |
| 3. Logical focus order | Tab order checked across `RovingFocusGroup` & `docs-portal.test.tsx` | Full page focus order across portals unverified visually | **`PARTIALLY VERIFIED`** |
| 4. Focus trapping & restoration in dialogs | `FocusScope` + `Dialog` trap/restore verified in `primitives.test.tsx` & `a11y.test.tsx` | Real browser modal inertness unverified | **`PARTIALLY VERIFIED`** |
| 5–7. Accessible names, ARIA roles/states & form labels/errors | `vitest-axe` (`0` violations across `16` calls), `aria-invalid`/`aria-describedby` in `forms.test.tsx` | Live SR announcement phrasing not tested | **`PARTIALLY VERIFIED`** |
| 8. Color contrast (WCAG AA/AAA math) | `themes.test.ts` + `theme-contract.test.ts` check all `8` canonical + `14` Studio presets in light & dark (`0` failures) | Computed browser pixel contrast (glass blur / gradients) unverified | **`PARTIALLY VERIFIED`** |
| 9. Reduced-motion support (`prefers-reduced-motion`) | `@media (prefers-reduced-motion: reduce)` collapses `--ts-motion-duration-*` to `0ms`; `motion.test.tsx` passes | Real OS reduced-motion emulation in Chromium not run | **`PARTIALLY VERIFIED`** |
| 10. Screen-reader semantics (NVDA / VoiceOver / JAWS) | `LiveRegion`, `VisuallyHidden`, `AnimatedText` DOM attributes asserted | No screen-reader software available in container | **`NOT VERIFIED`** |

---

## 4. Violations, Warnings & Remediation Recommendations

- **`axe-core` Violations Found:** `0` across all executed JSDOM suites (`vitest.log`).
- **Observed Test-Hygiene Issue (Severity: `P3` Low):** `vitest.log` emits **7** React Testing Library `act(...)` stderr warnings outside `primitives.test.tsx`:
  - `packages/components/tests/components.test.tsx`: `PopoverContent` (`1`), `Presence` (`2`)
  - `packages/components/tests/phase6-signature.test.tsx`: `MorphingContainer` (`1`)
  - `tests/accessibility/a11y.test.tsx`: `ComboboxContent` (`1`), `Presence` (`2`)
  - *Reproduction:* Run `npx vitest run` and inspect stderr (`evidence/vitest.log`).
  - *Recommendation:* Audit timer/state transitions inside `Presence`, `PopoverContent`, `ComboboxContent`, and `MorphingContainer` test harnesses and wrap async state updates cleanly in `act(...)`.
- **Untested Block & Utility Entries (Severity: `P2` Medium):** Add dedicated `@testing-library/react` + `vitest-axe` integration tests for `Analytics Bento Block`, `Auth Card Block`, and `FormContext`, and run Playwright `@axe-core/playwright` + manual VoiceOver/NVDA + `forced-colors: active` verification in Chromium staging.
