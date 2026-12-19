# Implementation Phases — Tessera UI

This roadmap sequences implementation from foundational tokens and headless primitives up through components, CLI/registry tooling, and the interactive Documentation, Playground, and Theme Studio web experience.

---

## 1. Implementation Dependency Graph

```
[Phase 1: Workspace, Tokens & Themes]
   ├── pnpm-workspace.yaml + turbo.json + root preview bridge
   ├── @tessera-ui/tokens (OKLCH, DTCG, contrast validator, CSS/TW4 emitters)
   └── @tessera-ui/themes (architect, editorial, midnight, high-contrast CSS)
            │
            ▼
[Phase 2: Headless Primitives & Motion Core]
   ├── @tessera-ui/primitives (Slot, Portal, Presence, FocusScope, RovingFocus,
   │                           DismissableLayer, Floating, Dialog, Tabs, Select, Toast)
   └── @tessera-ui/motion (CSS springs, MotionSlot, useReducedMotion, ./framer adapter)
            │
            ▼
[Phase 3: Wave 1 & 2 Components + Dual CSS Layer]
   ├── @tessera-ui/components (Button, Card, Input, Switch, Dialog, Popover, Tabs,
   │                           Select, Command, Drawer, Dropdown, Accordion, Toast)
   └── @tessera-ui/react (Umbrella package + tree-shaking verification)
            │
            ▼
[Phase 4: Registry & CLI Distribution Engine]
   ├── @tessera-ui/registry (AST prop/dep extractor -> static /r/*.json)
   └── @tessera-ui/cli (init, add, diff, update, theme, doctor + AST transforms)
            │
            ▼
[Phase 5: Docs Website, Interactive Playground & Theme Studio]
   ├── Live Docs Site (consumes @tessera-ui/registry prop tables & examples)
   ├── Interactive Component Playground (live props, density, motion tier toggle)
   └── Theme Studio (OKLCH accent picker, radius/density controls -> CSS/JSON export)
            │
            ▼
[Phase 6: Wave 3 Kinetic/Data Components & Full CI Hardening]
   ├── Wave 3 Components (DataTable, DatePicker, SpotlightCard, MagneticButton, Dock, KineticText)
   ├── Blocks (auth-card, command-search, settings-shell, analytics-bento)
   └── Full Playwright A11y, Dual-CSS Parity, RSC Fixture & Bundle Budget Gates
```

---

## 2. Phase-by-Phase Execution Plan & Exit Criteria

### Phase 1 — Monorepo Foundation, Token Engine & Themes
- **Deliverables:** `pnpm-workspace.yaml`, `turbo.json`, shared TSConfig/ESLint configs, `@tessera-ui/tokens` generator + contrast validator, `@tessera-ui/themes` presets (`architect`, `editorial`, `midnight`, `high-contrast`), and root Vite/TS workspace aliasing.
- **Exit Criteria:** `build:tokens` emits valid Tailwind v4 `@theme`, standalone CSS variables, and TypeScript constants; all semantic pairings pass WCAG AA contrast check automatically.

### Phase 2 — Headless Accessibility Primitives & Motion Engine
- **Deliverables:** `@tessera-ui/primitives` core utilities (`Slot`, `Portal`, `Presence`, `FocusScope`, `RovingFocusGroup`, `DismissableLayer`, `LiveRegion`) and widget primitives (`Dialog`, `Popover`, `Tooltip`, `Tabs`, `Select`, `Switch`, `Checkbox`, `Command`, `Toast`), plus `@tessera-ui/motion` core + `./framer` lazy adapter.
- **Exit Criteria:** Unit & `vitest-axe` tests pass on every primitive; `Presence` unmounts reliably under both CSS animation and `prefers-reduced-motion`.

### Phase 3 — Styled Components (Waves 1 & 2) & Dual CSS
- **Deliverables:** Canonical Wave 1 & Wave 2 components in `@tessera-ui/components` with colocated `.meta.ts`, `.examples.tsx`, and `.css` standalone fallback stylesheets, plus `@tessera-ui/react` umbrella export.
- **Exit Criteria:** Components render identically in Tailwind v4 and standalone CSS mode; `'use client'` boundaries verified; zero runtime `motion` requirement.

### Phase 4 — Metadata Registry & CLI Engine
- **Deliverables:** `@tessera-ui/registry` AST extractor emitting `/r/*.json`; `@tessera-ui/cli` supporting `init`, `add`, `diff`, `update`, `theme`, and `doctor` with `.tessera/lock.json` tracking.
- **Exit Criteria:** Automated roundtrip test installs components into fresh Tailwind v4 and non-Tailwind Vite templates and compiles cleanly with zero manual edits.

### Phase 5 — Documentation Site, Playground & Theme Studio
- **Deliverables:** Full developer web application (hosted on the root preview app on port 3000) featuring:
  - Architectural Overview & Interactive Getting Started (CLI mode picker)
  - Component Docs auto-generated from `@tessera-ui/registry` (live prop tables, keyboard matrices, copy-ready snippets for npm & CLI)
  - Interactive Playground (toggle theme, color mode, density, motion tier: CSS-only vs Framer vs Reduced Motion, and Tailwind vs Standalone preview)
  - Live OKLCH Theme Studio (customize hue, chroma, radius, density, font pairing, live WCAG contrast readout, and 1-click CSS / `tessera.json` export)
- **Exit Criteria:** All registry components render interactively in the Playground; Theme Studio exports apply cleanly to real components; full Vite build & TypeScript checks pass.

### Phase 6 — Wave 3 Kinetic/Data Suite, Blocks & Release Hardening
- **Deliverables:** `DataTable`, `DatePicker`, `SpotlightCard`, `MagneticButton`, `KineticText`, `Dock`, `Marquee`, composed registry Blocks, Playwright keyboard/axe/visual suites, and `publint` / `size-limit` release checks.
- **Exit Criteria:** 100% CI matrix green across Playwright a11y, forced-colors, RSC fixture, and bundle budgets.

### Phase 7 — Advanced Theme Studio & Visual Customization Engine *(Completed)*
- **Deliverables:** Schema v2.0.0 theme engine (`@tessera-ui/themes`), expanded token conversions & tonal/harmonic math (`@tessera-ui/tokens`), 14 cohesive built-in presets, component-level `--ts-comp-*` overrides, token-bound chart palettes, 10-section Theme Studio with undo/redo & `LocalStorageThemeAdapter` persistence, Live Responsive Component Playground, and 10 technical verification reports.
- **Exit Criteria:** All 14 built-in themes + generator pass WCAG AA contrast in light & dark modes, zero hardcoded colors in `@tessera-ui/components`, `vitest-axe` zero violations on Theme Studio, full monorepo build/typecheck/lint/publint/test green.

### Phase 8 — Component Registry & Intelligent CLI Engine *(Completed)*
- **Deliverables:** Modular `@tessera-ui/registry-schema`, `@tessera-ui/dependency-resolver`, `@tessera-ui/project-detector`, `@tessera-ui/installer`, upgraded `@tessera-ui/registry` (113-item static `/registry/` catalog), and Commander.js `@tessera-ui/cli` (`tessera-ui` binary supporting `init`, `add`, `search`, `info`, `list`, `inspect`, `doctor`, `update`, `validate`).
- **Exit Criteria:** Verified end-to-end across 6 real-world sample project stacks (React+Vite+TS, React+Vite+JS, Next.js App Router, Next.js Pages Router, Tailwind CSS v4, Tailwind CSS v3) with real CLI installs, `tsc --noEmit`, production builds, and runtime React rendering.

### Phase 9 — NPM Distribution & Production Package Ecosystem *(Completed — Local Tarballs Verified, Not Published Publicly)*
- **Deliverables:** Production-hardened `.mjs`/`.d.mts`/`.mjs.map` packaging across all 15 `@tessera-ui/*` packages, 42 modular subpaths on `@tessera-ui/components`, isolated optional peers (`motion`, `gsap`, `react-hook-form`, `zod`), standalone bundled registry for `@tessera-ui/cli`, `tessera-ui migrate` CLI, Changesets + GitHub Actions CI/OIDC Release workflows + Dependabot, `tooling/release-checks.mjs`, and 12 Phase 9 ecosystem docs.
- **Exit Criteria:** `publint` (`15/15` clean), `release:dry-run` (SemVer, gzip bundle budgets, tarball inspection), tree-shaking, Node SSR, and 6 isolated `.tgz` tarball consumer acceptance tests passing.

### Phase 10 — Documentation Website & Interactive Playground *(Completed)*
- **Deliverables:** TypeScript AST + registry manifest documentation generator (`tooling/generate-docs-data.mjs`) indexing all **15** packages (**1,083** symbols, **2,943** props) and all **113** registry items with honest completeness metrics (`20 complete / 92 partial / 1 incomplete`); complete docs portal (`src/App.tsx`, `src/docs/*`, `apps/docs/`) featuring Home Overview, **15** Getting Started & Migration guides, Component Docs, responsive Interactive Playground + safe zero-`eval` AST JSX editor (`76` interactive registry items), Monorepo API Reference, Registry Explorer, integrated Theme Studio, Motion Playground & Catalog, global `⌘K` search, and 11 Phase 10 reports.
- **Exit Criteria:** `build:docs-data`, `build:all`, `build:registry`, `build`, `typecheck` (34/34), `lint:code` (0 errors), `publint` (15/15), `release:dry-run`, and `vitest run` (33 files / 161 tests including `vitest-axe` zero violations) all passing cleanly.

### Phase 11 — Production Hardening, Performance, Security & Release Readiness *(Completed — Awaiting Maintainer Review Before Phase 12)*
- **Deliverables:** Hardened declarative JSX sandbox (`src/docs/jsxSandbox.tsx` with depth/node/length caps, `Object.hasOwn()`, strict dangerous prop/URI/entity decoding, and safe scalar style checks), installer/CLI/migrate path & symlink confinement (`assertSafeFileConfinement`), theme selector/CSS token/storage sanitization, build-only strict CSP + `_headers` + `health.json`, route-level lazy code splitting & split JSON modules (`coverage.ts`, `registryData.ts`, `apiReferenceData.ts`) cutting initial docs boot JS from ~3.1 MB to `685,713 B` raw (`200,685 B` gzip), synchronous `RovingFocusGroup` focus restoration (zero `act(...)` warnings), hardened CI/Release workflows, new security & isolated `.tgz` cross-framework consumer acceptance suites, benchmark script (`tooling/phase11-benchmark.mjs`), 18 Phase 11 audit reports, and `walkthrough.md`.
- **Exit Criteria:** `build:all`, `build`, `build --workspace=@tessera-ui/docs`, `typecheck` (34/34), `lint:code` (0 errors), `format:check`, `publint` (15/15), `vitest run` (35 files / 169 tests), `check:versions`, `check:bundles`, `check:tarballs`, `release:dry-run`, and `bun audit` (0 vulnerabilities across 566 packages) passing locally; headless Chromium/Lighthouse runtime checks explicitly classified as not verified in this environment.

