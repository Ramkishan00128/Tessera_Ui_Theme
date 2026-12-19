# Primitives Architecture & Component Contracts — Tessera UI

Tessera UI builds its headless interaction layer inside **`@tessera-ui/primitives`**, powered by **`@tessera-ui/utils`**, **`@tessera-ui/hooks`**, and **`@floating-ui/dom`** solely for viewport-aware anchor placement. All 12 primitives share a single unified React 19 primitive system with native `ref` props, `asChild` / `Slot` element merging, `useControllableState`, and strict WAI-ARIA APG 1.2 + WCAG 2.2 AA compliance.

---

## 1. Shared Foundation Utilities & Hooks

### `@tessera-ui/utils`
- **Class Merging & Variants:** `cx`, `tv`, `VariantProps<typeof fn>`.
- **Element Composition:** `composeRefs`, `assignRef`, `mergeProps` (chains event handlers, merges `className` and `style`).
- **Keyboard & Focus Helpers:** `KEYS`, `isActivationKey`, `getOrientationArrowStep` (LTR/RTL aware), `wrapIndex`, `findTypeaheadMatch`, `getFocusableElements`, `isElementFocusable`.
- **Responsive Helpers:** `BREAKPOINT_ORDER`, `BREAKPOINT_QUERIES`, `resolveResponsiveValue`.

### `@tessera-ui/hooks`
- **Identity & State:** `useId`, `useControllableState`, `usePrevious`.
- **Composition & Lifecycle:** `useIsomorphicLayoutEffect`, `useComposedRefs`, `useEventListener`.
- **Overlay & Interaction:** `useOutsideClick`, `useScrollLock` (reference-counted body scroll lock with scrollbar-width compensation), `useFocusReturn`, `useTypeahead`.
- **Environment & Responsive:** `useMediaQuery`, `useReducedMotion`, `useBreakpoint`, `useResponsiveValue`.

---

## 2. Shared Behavioral Subsystems (`@tessera-ui/primitives`)

| Subsystem | Responsibility | Key Guarantees |
| :--- | :--- | :--- |
| `Slot` | Polymorphic `asChild` prop & ref composition | Merges classes, styles, event handlers, and React 19 refs cleanly |
| `Portal` | Safe `document.body` / custom container mounting | SSR-safe via `useSyncExternalStore`; renders `null` on server |
| `Presence` | CSS-first enter/exit unmount lifecycle | Respects `prefers-reduced-motion`, awaits `animationend`/`transitionend` |
| `FocusScope` | Modal focus trapping & trigger restoration | `initialFocusRef`, `finalFocusRef`, Tab / Shift+Tab cycling |
| `DismissableLayer` | Depth-aware overlay stack management | `Escape` and outside-pointer dismiss only the topmost active layer |
| `RovingFocusGroup` | Single-tab-stop composite navigation | DOM-order sorting, Arrow keys, `Home`/`End`, RTL mirroring, `loop` |
| `LiveRegion` / `announceToScreenReader` | Polite/assertive ARIA announcements | `role="status"` / `role="alert"` singleton & declarative announcer |
| `createPrimitiveContext` | Compound-component boundary enforcement | Throws descriptive context error when sub-parts mount outside Root |

---

## 3. Primitive Contracts

Every primitive satisfies all eight architectural contract dimensions:

### 1. `Dialog`
- **Parts:** `Dialog`, `DialogTrigger`, `DialogPortal`, `DialogOverlay`, `DialogContent`, `DialogTitle`, `DialogDescription`, `DialogClose`
- **Props:** `open`, `defaultOpen`, `modal` (default `true`), `initialFocusRef`, `finalFocusRef`, `asChild` (Trigger/Close)
- **Events:** `onOpenChange`, `onEscapeKeyDown`, `onInteractOutside`
- **State Behavior:** Controlled/uncontrolled via `useControllableState`; reference-counted `useScrollLock` when `modal && open`; `data-state="open|closed"`
- **Keyboard Behavior:** `Tab`/`Shift+Tab` trapped inside modal scope; `Escape` dismisses topmost layer and restores focus to trigger
- **Accessibility Behavior:** `role="dialog"`, `aria-modal="true"`, `aria-labelledby` (`DialogTitle`), `aria-describedby` (`DialogDescription`), `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`
- **Styling Hooks:** `data-state="open|closing|closed"` on Overlay & Content
- **Error Handling:** Throws contextual error if sub-parts render outside `<Dialog>`; `warnInDev` alerts if `<DialogContent>` lacks `<DialogTitle>` / `aria-label`
- **SSR Behavior:** Renders trigger safely on server; `DialogPortal`/`DialogContent` remain unmounted until hydrated/opened

### 2. `Popover`
- **Parts:** `Popover`, `PopoverAnchor`, `PopoverTrigger`, `PopoverPortal`, `PopoverContent`, `PopoverClose`
- **Props:** `open`, `defaultOpen`, `modal`, `side`, `align`, `sideOffset`, `asChild`
- **Events:** `onOpenChange`
- **State Behavior:** Controlled/uncontrolled `open`; coordinates computed via `@floating-ui/dom` (`flip`, `shift`, `offset`)
- **Keyboard Behavior:** Trigger opens on click/Enter/Space; `Escape` closes and restores trigger focus
- **Accessibility Behavior:** `role="dialog"`, `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`
- **Styling Hooks:** `data-state`, `data-side="top|right|bottom|left"`
- **Error Handling:** Throws if parts render outside `<Popover>`
- **SSR Behavior:** Zero server DOM reads; floating coords calculated inside `useEffect`

### 3. `Tooltip`
- **Parts:** `TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipPortal`, `TooltipContent`
- **Props:** `open`, `defaultOpen`, `delayDuration`, `side`, `sideOffset`, `asChild`
- **Events:** `onOpenChange`
- **State Behavior:** Delayed pointer hover & immediate keyboard focus open/close with cleanup timers
- **Keyboard Behavior:** Opens on focus, dismisses immediately on `Escape` or blur
- **Accessibility Behavior:** `role="tooltip"`, trigger links `aria-describedby` while active
- **Styling Hooks:** `data-state`, `data-side`
- **Error Handling:** Contextual error outside `<Tooltip>`; defaults gracefully if `<TooltipProvider>` is omitted (`delayDuration: 350`)
- **SSR Behavior:** Portal/content skipped on server; trigger renders semantic button/slot

### 4 & 5. `Menu` & `Dropdown` (`Menu*` / `Dropdown*` aliases)
- **Parts:** `Menu`/`Dropdown`, `*Trigger`, `*Portal`, `*Content`, `*Item`, `*CheckboxItem`, `*RadioGroup`, `*RadioItem`, `*Group`, `*Label`, `*Separator`, `*Sub`, `*SubTrigger`, `*SubContent`
- **Props:** `open`, `defaultOpen`, `dir`, `side`, `align`, `sideOffset`, `loop`, `closeOnSelect`, `checked`, `value`
- **Events:** `onOpenChange`, `onSelect`, `onCheckedChange`, `onValueChange`
- **State Behavior:** Controlled/uncontrolled menu + submenu + checkbox + radio group state
- **Keyboard Behavior:** Trigger opens via `ArrowDown`/`ArrowUp`/`Enter`/`Space`; Content supports `ArrowDown`/`ArrowUp`/`Home`/`End`, buffered typeahead jump, `ArrowRight`/`ArrowLeft` RTL-aware submenus, `Enter`/`Space` selection, `Escape` dismissal
- **Accessibility Behavior:** `role="menu"`, `role="menuitem"`, `role="menuitemcheckbox"`, `role="menuitemradio"`, `aria-checked`, `aria-haspopup="menu"`, `aria-expanded`, `role="separator"`
- **Styling Hooks:** `data-state`, `data-side`, `data-disabled`
- **Error Handling:** Strict context guards on Root, Content registry, RadioGroup, and Sub
- **SSR Behavior:** Floating positioning deferred to `useEffect`; triggers render cleanly on server

### 6. `Select`
- **Parts:** `Select`, `SelectTrigger`, `SelectValue`, `SelectPortal`, `SelectContent`, `SelectViewport`, `SelectGroup`, `SelectLabel`, `SelectItem`, `SelectItemText`, `SelectItemIndicator`, `SelectSeparator`
- **Props:** `value`, `defaultValue`, `open`, `defaultOpen`, `disabled`, `required`, `name`, `side`, `align`, `sideOffset`
- **Events:** `onValueChange`, `onOpenChange`
- **State Behavior:** Registers option labels for `<SelectValue>` display and syncs hidden `<input>` for native `<form>` submission
- **Keyboard Behavior:** Trigger opens on `ArrowDown`/`ArrowUp`/`Enter`/`Space`; Listbox navigates via `ArrowDown`/`ArrowUp`/`Home`/`End` + typeahead, selects via `Enter`/`Space`, closes via `Escape` restoring trigger focus
- **Accessibility Behavior:** Trigger `role="combobox"` + `aria-haspopup="listbox"` + `aria-expanded` + `aria-controls`; Content `role="listbox"`; Item `role="option"` + `aria-selected`
- **Styling Hooks:** `data-state="checked|unchecked|open|closed"`, `data-placeholder`, `data-disabled`, `data-side`
- **Error Handling:** Context guards on `<Select>` and `<SelectItem>`
- **SSR Behavior:** Renders selected/placeholder text and hidden form input cleanly in SSR HTML

### 7. `Tabs`
- **Parts:** `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`
- **Props:** `value`, `defaultValue`, `orientation` (`horizontal|vertical`), `dir`, `activationMode` (`automatic|manual`), `forceMount`, `asChild`
- **Events:** `onValueChange`
- **State Behavior:** Controlled/uncontrolled active tab synced with `RovingFocusGroup`
- **Keyboard Behavior:** `ArrowLeft`/`ArrowRight` (or `ArrowUp`/`ArrowDown` when vertical, mirrored for RTL), `Home`/`End`, automatic selection or `Enter`/`Space` manual activation
- **Accessibility Behavior:** `role="tablist"` (`aria-orientation`), `role="tab"` (`aria-selected`, `aria-controls`), `role="tabpanel"` (`aria-labelledby`)
- **Styling Hooks:** `data-state="active|inactive"`, `data-orientation`, `data-disabled`
- **Error Handling:** Contextual error outside `<Tabs>`
- **SSR Behavior:** Deterministic `id` linking for initial active panel in SSR HTML

### 8. `Accordion`
- **Parts:** `Accordion`, `AccordionItem`, `AccordionHeader`, `AccordionTrigger`, `AccordionContent`
- **Props:** Discriminated `type="single" | "multiple"`, `value`, `defaultValue`, `collapsible`, `disabled`, `forceMount`, `as="h2|h3|h4"`
- **Events:** `onValueChange`
- **State Behavior:** Single-open (with optional `collapsible`) or multi-open array state
- **Keyboard Behavior:** `Enter`/`Space` toggles section; `ArrowDown`/`ArrowUp`/`Home`/`End` navigates across enabled headers
- **Accessibility Behavior:** Heading hierarchy + `button[aria-expanded][aria-controls]` + `role="region"[aria-labelledby]`
- **Styling Hooks:** `data-state="open|closed"`, `data-disabled`
- **Error Handling:** Context guards on `<Accordion>` and `<AccordionItem>`
- **SSR Behavior:** Renders initial expanded panels directly in SSR output

### 9. `Checkbox`
- **Parts:** `Checkbox`, `CheckboxIndicator`
- **Props:** `checked` (`boolean | 'indeterminate'`), `defaultChecked`, `disabled`, `required`, `name`, `value`, `asChild`, `forceMount`
- **Events:** `onCheckedChange`
- **State Behavior:** Tri-state (`true`, `false`, `'indeterminate'`); syncs hidden `<input type="checkbox">` (including `.indeterminate`) and `<form>` `reset`
- **Keyboard Behavior:** `Space` toggles checked state (`Enter` prevented per WAI-ARIA checkbox pattern)
- **Accessibility Behavior:** `role="checkbox"`, `aria-checked="true|false|mixed"`, `aria-required`
- **Styling Hooks:** `data-state="checked|unchecked|indeterminate"`, `data-disabled`
- **Error Handling:** Contextual error on `<CheckboxIndicator>` outside `<Checkbox>`
- **SSR Behavior:** Deterministic attributes & optional hidden input in SSR HTML

### 10. `RadioGroup`
- **Parts:** `RadioGroup`, `RadioGroupItem`, `RadioGroupIndicator`
- **Props:** `value`, `defaultValue`, `name`, `disabled`, `required`, `orientation`, `dir`, `loop`, `asChild`
- **Events:** `onValueChange`
- **State Behavior:** Single-choice value coordinated with `RovingFocusGroup` + hidden `<input type="radio">` per item when `name` is set
- **Keyboard Behavior:** Arrow keys move focus and commit selection per WAI-ARIA RadioGroup; `Home`/`End` jump; `loop` wraps
- **Accessibility Behavior:** `role="radiogroup"` (`aria-orientation`, `aria-required`), `role="radio"` (`aria-checked`)
- **Styling Hooks:** `data-state="checked|unchecked"`, `data-disabled`
- **Error Handling:** Contextual guards on `<RadioGroup>` and `<RadioGroupItem>`
- **SSR Behavior:** Renders single `tabIndex={0}` stop cleanly on server and client

### 11. `Switch`
- **Parts:** `Switch`, `SwitchThumb`
- **Props:** `checked`, `defaultChecked`, `disabled`, `required`, `name`, `value`, `asChild`
- **Events:** `onCheckedChange`
- **State Behavior:** Controlled/uncontrolled boolean with hidden `<input type="checkbox">` form sync & reset handling
- **Keyboard Behavior:** `Space` & `Enter` toggle state cleanly
- **Accessibility Behavior:** `role="switch"`, `aria-checked="true|false"`, `aria-required`
- **Styling Hooks:** `data-state="checked|unchecked"`, `data-disabled`
- **Error Handling:** Context guard on `<SwitchThumb>` outside `<Switch>`
- **SSR Behavior:** Deterministic `aria-checked` and `data-state` in SSR HTML

### 12. `Combobox`
- **Parts:** `Combobox`, `ComboboxAnchor`, `ComboboxInput`, `ComboboxTrigger`, `ComboboxClear`, `ComboboxPortal`, `ComboboxContent`, `ComboboxEmpty`, `ComboboxGroup`, `ComboboxLabel`, `ComboboxItem`, `ComboboxItemText`, `ComboboxItemIndicator`
- **Props:** `value`, `defaultValue`, `inputValue`, `defaultInputValue`, `open`, `defaultOpen`, `disabled`, `required`, `name`, `filterItems`
- **Events:** `onValueChange`, `onInputValueChange`, `onOpenChange`
- **State Behavior:** Coordinates editable query, filtered visible options, `highlightedValue`, selected `value`, and hidden form `<input>`
- **Keyboard Behavior:** Focus remains in input (`aria-activedescendant` updates): `ArrowDown`/`ArrowUp`/`Home`/`End` navigate options, `Enter` commits highlighted option, `Escape` closes popup
- **Accessibility Behavior:** `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `role="listbox"`, `role="option"`, `aria-selected`, `role="status"` on empty state
- **Styling Hooks:** `data-state`, `data-highlighted`, `data-disabled`, `data-side`
- **Error Handling:** Context guards on `<Combobox>` and `<ComboboxItem>`
- **SSR Behavior:** Renders `<input>` and optional hidden value input safely on server
