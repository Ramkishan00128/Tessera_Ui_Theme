# Component Roadmap — Tessera UI

Tessera UI organizes its component ecosystem into **three release waves** across six functional domains, prioritizing foundational primitives and accessibility parity before kinetic showcase modules and complex data surfaces.

---

## 1. Component Taxonomy & RSC Classification

- **RSC-Safe (Server-Renderable):** Components containing zero client hooks (`useState`, `useEffect`, `useRef` handlers). Exported without `'use client'`.
- **Interactive Client (`'use client'`):** Components requiring DOM focus management, state machines, or pointer/keyboard handlers. Accept Server Component children seamlessly.
- **Kinetic Modules:** Optional high-craft interactive/motion components built on the same token + reduced-motion contracts.

---

## 2. Release Wave 1 — Core Foundation (MVP Ecosystem)

*Goal: Complete everyday application building blocks capable of replacing shadcn/ui + Radix for 80% of SaaS/web product UI.*

| Component | Category | Primitive Dependency | RSC Safe? | Motion Tier | Priority |
| :--- | :--- | :--- | :---: | :--- | :---: |
| **Box / Stack / Grid** | Layout | None | Yes | None | P0 |
| **Text / Heading / Code** | Typography | None | Yes | None | P0 |
| **Button / IconButton** | Actions | `Slot` | Client (press/asChild) | Tier 1 (`tactilePress`) | P0 |
| **Badge / Tag / Kbd** | Display | None | Yes | None | P0 |
| **Card** (Header/Body/Footer) | Surfaces | None | Yes | Optional Tier 1 | P0 |
| **Separator / Skeleton** | Display | None | Yes | Tier 1 (CSS shimmer) | P0 |
| **Avatar** | Display | `AvatarPrimitive` | Client (img fallback) | None | P0 |
| **Input / Textarea / Field** | Forms | `FieldPrimitive` | Client | Tier 1 (focus ring) | P0 |
| **Checkbox / Switch / RadioGroup** | Forms | `Checkbox/Switch/Radio` | Client | Tier 1 (spring check) | P0 |
| **Dialog / AlertDialog** | Overlays | `Dialog`, `FocusScope`, `Presence` | Client | Tier 1 + Tier 2 | P0 |
| **Popover / Tooltip** | Overlays | `Floating` (`@floating-ui/dom`) | Client | Tier 1 (origin-aware) | P0 |
| **Tabs** | Navigation | `Tabs`, `RovingFocus` | Client | Tier 1 + Tier 2 (`layoutId`) | P0 |
| **Toast / Toaster** | Feedback | `ToastManager`, `LiveRegion` | Client | Tier 1 + Tier 2 (swipe) | P0 |

---

## 3. Release Wave 2 — Application Depth & Navigation

*Goal: Rich interactive forms, command palettes, drawers, and structured data views.*

| Component | Category | Primitive Dependency | RSC Safe? | Motion Tier | Priority |
| :--- | :--- | :--- | :---: | :--- | :---: |
| **Select / Combobox** | Forms | `Listbox`, `Floating`, `Typeahead` | Client | Tier 1 | P1 |
| **Slider / RangeSlider** | Forms | `SliderPrimitive` | Client | Tier 1 + Tier 2 (thumb) | P1 |
| **Drawer / Sheet** | Overlays | `Dialog`, `DragDismiss` | Client | Tier 1 + Tier 2 (drag) | P1 |
| **DropdownMenu / ContextMenu** | Overlays | `Menu`, `RovingFocus`, `Floating` | Client | Tier 1 | P1 |
| **CommandPalette (`Command`)** | Navigation | `CommandPrimitive` (fuzzy filter) | Client | Tier 1 + Tier 2 | P1 |
| **Accordion / Collapsible** | Navigation | `Disclosure`, `Presence` | Client | Tier 1 (grid-row / height) | P1 |
| **Breadcrumb / Pagination** | Navigation | `Slot` | Yes (Breadcrumb) / Client | None | P1 |
| **Progress / Spinner** | Feedback | `ProgressPrimitive` | Yes (static) / Client | Tier 1 | P1 |
| **Table** (Semantic HTML) | Data | None | Yes | None | P1 |
| **HoverCard** | Overlays | `Floating`, `DelayGroup` | Client | Tier 1 | P1 |

---

## 4. Release Wave 3 — Kinetic Craft & Enterprise Patterns

*Goal: High-craft interactive motion components (competing with Magic UI / Aceternity) + high-density SaaS data components.*

| Component | Category | Primitive / Engine | Accessibility Requirement | Priority |
| :--- | :--- | :--- | :--- | :---: |
| **DataTable** (Sort, Filter, Select, Virtualize) | Data | `Table` + `Checkbox` + keyboard grid nav | `aria-sort`, keyboard row/cell nav, SR announcements | P2 |
| **DatePicker / Calendar** | Forms | `GridNavigation` + `Popover` + `Intl` | Full arrow-key grid, screen-reader date labels | P2 |
| **SpotlightCard** | Kinetic | `Card` + pointer CSS vars (`--ts-mouse-x/y`) | Degrades cleanly on touch & `prefers-reduced-motion` | P2 |
| **MagneticButton** | Kinetic | `Button` + `@tessera-ui/motion` Tier 2 | Disabled when reduced-motion active; zero layout shift | P2 |
| **KineticText** (Split / Blur-In / NumberTicker) | Kinetic | `MotionSlot` + `aria-label` intact | Screen reader reads single unsplit string via `sr-only` | P2 |
| **Dock** (Magnification Nav) | Kinetic | `RovingFocus` + `MotionSlot` | Full Left/Right arrow & Tab keyboard parity | P2 |
| **Marquee** | Kinetic | CSS infinite scroll + pause on hover/focus | `pauseOnFocus`, reduced-motion static grid fallback | P2 |
| **Stepper / Timeline** | Data/Nav | Semantic `<ol>` + ARIA `aria-current="step"` | Pure RSC unless interactive step switching | P2 |

---

## 5. Registry "Blocks" (Composed Patterns)

Beyond individual components, `@tessera-ui/registry` distributes multi-component **Blocks** installable via `tessera add block/<name>`:
- `block/auth-card` (Email/Passkey/OAuth sign-in with Field validation)
- `block/command-search` (Global `⌘K` search dialog wired to Navigation + Categories)
- `block/settings-shell` (Sidebar nav, Tabs, Theme & Density selector, Save bar)
- `block/analytics-bento` (StatCards, DataTable with filters, SpotlightCard metrics)

---

## 6. Phase 7 Theme Studio & Override Integration
- All Wave 1–3 components and Phase 6 charts/signature experiences consume semantic `--ts-*` CSS tokens with zero hardcoded colors in `packages/components/src`.
- Every component family accepts scoped theme overrides (`button`, `input`, `card`, `dialog`, `dropdown`, `tooltip`, `navigation`, `table`, `dataGrid`, `chart`, `advanced`) via `--ts-comp-<target>-*` custom properties and `<ThemeScope componentOverrides={...}>`.

## 7. Phase 8 Registry & CLI Distribution
- Every Wave 1–3 component, chart, signature animation module, utility, hook, primitive, block, and built-in theme is published into `/registry/` (`index.json` v2.0.0) with SHA-256 manifests.
- Installable into React, Vite, and Next.js projects (TS & JS, Tailwind v4/v3/standalone CSS) via `tessera-ui add <items...>`.

## 8. Phase 9 Modular NPM Package Distribution
- `@tessera-ui/components` exposes **42 granular ESM + `.d.mts` subpaths** (preserving `'use client'` on interactive entries and keeping `./badge`, `./separator`, `./layout`, and `./typography` RSC-safe).
- Optional integrations (`motion`, `gsap`, `react-hook-form`, `zod`) are isolated so consumers only bundle what they install and import (`@tessera-ui/components/rhf`, `@tessera-ui/motion/framer`, `@tessera-ui/motion/gsap`).

## 9. Phase 10 Documentation Website & Interactive Playground
- All **113** registry items and **15** workspace packages are indexed by `tooling/generate-docs-data.mjs` (`1,083` symbols, **2,943** AST-extracted props) and published into the documentation portal (`src/docs/*` + `@tessera-ui/docs`).
- **76** registry components feature curated interactive playgrounds with bi-directional prop controls, responsive Desktop/Tablet/Mobile viewport frames, scoped theme switching across all 17 presets, and safe declarative JSX live editing.

## 10. Phase 11 Production Hardening & Release Readiness
- **Security & Trust Boundaries:** Hardened the declarative JSX sandbox (`src/docs/jsxSandbox.tsx`), enforced symlink-safe file confinement across installer/CLI/migrations (`@tessera-ui/installer`, `@tessera-ui/cli`), sanitized custom theme selector/CSS token/storage hydration (`@tessera-ui/themes`), and added strict build-time CSP + `_headers` + `health.json`.
- **Performance & Distribution:** Code-split docs routes and JSON manifests (`77.9%` initial boot JS reduction from ~3.1 MB single file to `685,713 B` raw / `200,685 B` gzip across 8 preloaded chunks) while validating all 15 packages through `publint` (15/15), 24 bundle budgets, 35 test suites (169 tests), and isolated `.tgz` cross-framework consumer acceptance (TypeScript Vite, plain JavaScript `.jsx`, and RSC server token checks).
- **Verification Scope Boundaries:** Full local workspace builds, security PoCs, SSR/tarball compatibility checks, and unit/a11y tests pass cleanly; headless Chromium/Lighthouse runtime checks and public npm publishing (`npm publish` / git tags) remain unexecuted pending environment tooling and maintainer review.

