# Technical Architecture — Tessera UI

This document defines the end-to-end technical architecture of Tessera UI, detailing package boundaries, rendering lifecycles, RSC/SSR compatibility, and the answers to all ten mandatory architectural decisions.

---

## 1. High-Level System Architecture

Tessera UI separates **Design Tokens**, **Behavioral Primitives**, **Motion Orchestration**, **Visual Components**, and **Distribution Tooling** into strictly layered, acyclic packages.

```
                   +-----------------------------------+
                   |        @tessera-ui/registry        |
                   |  (AST Extractor + JSON Schemas)    |
                   +---------+---------------+---------+
                             |               |
            +----------------+               +----------------+
            v                                                 v
+-----------------------+                         +-----------------------+
|   @tessera-ui/cli     |                         |  Docs, Playground &   |
| (init/add/diff/theme) |                         |  Theme Studio (Apps)  |
+-----------+-----------+                         +-----------+-----------+
            | distributes source or configures npm            | consumes
            +------------------------+------------------------+
                                     v
                     +-------------------------------+
                     |    @tessera-ui/components     |
                     |  (Styled, Multi-Mode UI Kit)  |
                     +---+-----------+-----------+---+
                         |           |           |
        +----------------+           |           +----------------+
        v                            v                            v
+-------------------+    +-----------------------+    +-----------------------+
|@tessera-ui/tokens  |    |@tessera-ui/primitives |    |  @tessera-ui/motion   |
| (OKLCH + DTCG)    |    | (Headless A11y Core)  |    | (CSS-First + Adapter) |
+---------+---------+    +-----------------------+    +-----------+-----------+
          |                                                       | (optional peer)
          v                                                       v
+-------------------+                                 +-----------------------+
|@tessera-ui/themes |                                 |   motion/react        |
| (TW v4 & Pure CSS)|                                 |   (LazyMotion)        |
+-------------------+                                 +-----------------------+
```

---

## 2. Package Responsibilities & Strict Boundaries

| Package | Responsibility | Allowed Dependencies | Forbidden Dependencies |
| :--- | :--- | :--- | :--- |
| **`@tessera-ui/tokens`** | W3C DTCG JSON token definitions, OKLCH math, contrast validator, generators for CSS vars, TS constants, and Tailwind v4 `@theme`. | Zero runtime deps (pure TS/Node build scripts). | `react`, `motion`, DOM APIs. |
| **`@tessera-ui/themes`** | Prebuilt theme CSS packs (`architect`, `editorial`, `midnight`, `high-contrast`), Tailwind v4 preset CSS, standalone CSS reset/base layer, runtime theme injector helper. | `@tessera-ui/tokens` (types/build-time). | `react`, `motion`, `@tessera-ui/primitives`. |
| **`@tessera-ui/primitives`** | Unstyled headless components (`Dialog`, `Popover`, `Select`, `Tabs`, `Menu`, `Tooltip`, `Switch`, `Checkbox`, `Command`, `Presence`, `Slot`, `Portal`), focus management, keyboard roving, ARIA state machines. | `react` (>=19), `react-dom` (>=19), `@floating-ui/dom` (lightweight positioning). | `tailwindcss`, `motion`, `@tessera-ui/themes`, CSS files. |
| **`@tessera-ui/motion`** | Motion contracts (`MotionSlot`), `useReducedMotion()`, CSS spring `linear()` curves, `data-motion-state` lifecycle, and optional `./framer` subpath wrapping `motion/react` `LazyMotion`. | `react` (>=19); `motion` as **optional** `peerDependency`. | `@tessera-ui/primitives`, `@tessera-ui/components`. |
| **`@tessera-ui/components`** | Styled, production-ready UI components & kinetic effects combining primitives, semantic token CSS/Tailwind classes, and optional `MotionSlot` hooks. | `@tessera-ui/primitives`, `@tessera-ui/motion` (core only), `@tessera-ui/tokens`, `lucide-react` (peer or icon slot). | Hard dependency on `motion` (`motion` is never imported directly in default entry). |
| **`@tessera-ui/react`** | Convenience umbrella package re-exporting components, primitives, themes, and motion core with strict `sideEffects` preservation for tree-shaking. | `@tessera-ui/components`, `@tessera-ui/primitives`, `@tessera-ui/motion`, `@tessera-ui/themes`. | Build/CLI tooling. |
| **`@tessera-ui/registry`** | Canonical JSON Schema, TypeScript AST prop/example extractor, dependency graph resolver, SHA-256 integrity manifest generator. | `typescript` (build-time only), workspace metadata. | Runtime browser bundles. |
| **`@tessera-ui/cli`** | `tessera` CLI (`init`, `add`, `diff`, `update`, `theme`, `doctor`), AST import rewriter, package-manager detector, lockfile manager (`.tessera/lock.json`). | `@tessera-ui/registry` schema types, `commander`/`cac`, lightweight TS AST parser. | `react`, browser DOM. |

---

## 3. Mandatory Architectural Decisions (The 10 Questions Answered)

### 3.1 How Components Are Authored
- **React 19 Native:** Functional components using React 19's direct `ref` prop (no `forwardRef` wrapper clutter) and `useId()` for deterministic SSR/client ARIA linking (`aria-labelledby`, `aria-controls`).
- **Canonical Dual-Compatible Styling:** Components use a minimal internal utility `tv()` (~400 bytes, zero external `cva` dependency) emitting semantic base classes (`ts-button`, `ts-dialog-content`) paired with Tailwind v4 utility tokens (`bg-surface-elevated text-ink-primary`).
  - When consumed with Tailwind v4, utilities resolve directly against `@tessera-ui/themes/tailwind.css`.
  - When consumed **without** Tailwind, `@tessera-ui/components/styles.css` provides compiled rules targeting the semantic `ts-*` classes backed by `--ts-*` CSS custom properties.
- **Explicit RSC Boundaries:**
  - Pure visual/layout components (`Card`, `Badge`, `Stack`, `Grid`, `Text`, `Separator`, `Skeleton`, `Kbd`) contain **zero** client hooks and export **without** `'use client'`, executing purely as React Server Components.
  - Interactive components (`Dialog`, `Tabs`, `Select`, `Switch`, `Toast`) place `'use client'` strictly on their interactive modules, supporting RSC children slots (`<DialogContent>{serverRenderedData}</DialogContent>`).

### 3.2 How Components Are Registered
- Each component in `packages/components/src/<group>/<name>/` contains:
  - `<Name>.tsx` (canonical implementation)
  - `<Name>.css` (non-Tailwind semantic fallback styles & `@starting-style` rules)
  - `<Name>.meta.ts` (typed metadata: category, status, keywords, a11y notes, motion tier, supported variants)
  - `<Name>.examples.tsx` (live Playground & Docs examples)
- During `pnpm build:registry`, `@tessera-ui/registry` runs the TypeScript Compiler API across all `.meta.ts` and `.tsx` files to:
  1. Extract TypeScript props, defaults, JSDoc descriptions, and union options automatically.
  2. Parse AST `import` declarations to compute exact `dependencies` (npm) and `registryDependencies` (internal components/primitives).
  3. Generate SHA-256 hashes of every source file.
  4. Emit static JSON files (`public/r/index.json`, `public/r/components/<slug>.json`, `public/r/themes/<slug>.json`).

### 3.3 How Component Source Is Distributed
Tessera supports **both** distribution tracks from the single canonical source:
- **Track 1 — NPM Packages:** `tsup` compiles `packages/components` into ESM (`.mjs`) + `.d.ts` with `"preserveDirectives": true` (retaining `'use client'`), granular subpath exports (`@tessera-ui/components/button`, `@tessera-ui/components/dialog`), and `"sideEffects": ["**/*.css"]` for optimal bundler tree-shaking.
- **Track 2 — Copy-Paste Source Ownership:** `tessera add dialog` downloads `/r/components/dialog.json` and runs an AST transformer tailored to the consumer's `tessera.json`:
  - Rewrites `@tessera-ui/primitives` to either `@/components/ui/primitives` (full copy) or keeps `@tessera-ui/primitives` (hybrid mode).
  - Strips optional `@tessera-ui/motion/framer` imports if user selected `motionMode: "css-only"`.
  - Strips `.css` side-effect imports if user selected Tailwind-only mode, or copies CSS modules if using non-Tailwind CSS.

### 3.4 How Dependencies Are Resolved
- Every registry item defines `npmDependencies` (e.g., `@floating-ui/dom`), `peerDependencies`, and `registryDependencies` (e.g., `["button", "presence"]`).
- When `tessera add <item>` runs:
  1. Builds a topological DAG of `registryDependencies` (detecting cycles at registry build time).
  2. Checks `.tessera/lock.json` and local filesystem to skip already-installed up-to-date items.
  3. Aggregates missing `npmDependencies` adjusted by user's `distributionMode` and `motionMode`.
  4. Detects lockfile (`pnpm-lock.yaml`, `bun.lock`, `yarn.lock`, `package-lock.json`) and installs missing packages using the project's native package manager.

### 3.5 How Themes Are Applied
- Themes compile to pure CSS custom properties across three layers:
  1. **Primitive OKLCH scales** (`--ts-palette-indigo-500: oklch(0.58 0.22 264)`)
  2. **Semantic tokens** (`--ts-bg-canvas`, `--ts-bg-surface`, `--ts-ink-primary`, `--ts-border-subtle`, `--ts-accent-solid`)
  3. **Component tokens** (`--ts-btn-radius`, `--ts-dialog-backdrop`)
- Theme switching applies `data-theme="<name>"` and `data-color-scheme="light|dark"` (or `.dark` class for Tailwind compatibility) on `<html>`.
- **Zero-FOUC SSR Support:** Next.js App Router and SSR apps read a theme cookie server-side or inject a tiny (<350 byte) blocking inline script before first paint so dark mode and custom brand themes never flash.

### 3.6 How Animations Are Loaded
- Components never import `motion` directly. Instead, they render `<MotionSlot preset="dialogContent" state={state}>` from `@tessera-ui/motion`.
- **Default Behavior (0 KB Motion JS):** `<MotionSlot>` sets `data-motion-preset="dialogContent"` and `data-state="open|closing|closed"`, allowing CSS `@starting-style`, `@keyframes`, and `linear()` spring curves in `@tessera-ui/themes` to animate smoothly.
- **Enhanced Physics (Opt-in):** Wrapping the app in `<TesseraMotionProvider adapter={framerAdapter}>` (imported from `@tessera-ui/motion/framer`, which wraps `LazyMotion` with `domAnimation` dynamically) upgrades `<MotionSlot>` to use real spring solvers, `layoutId` shared element transitions, and gesture drag physics.

### 3.7 How Accessibility Is Enforced
- **Structural Enforcement:** Styled components cannot bypass `@tessera-ui/primitives`; every interactive overlay, listbox, tablist, and menu inherits focus trapping, scroll locking, `aria-activedescendant`/roving tabindex, and Escape/click-outside dismissal from verified primitives.
- **Dev-Mode Runtime Diagnostics:** In `NODE_ENV !== 'production'`, primitives warn immediately if a `<DialogContent>` lacks a `<DialogTitle>` (or `aria-label`), if an icon-only `<Button>` lacks an accessible label, or if nested interactive elements are detected.
- **CI Quality Gate:** Every component requires a passing Playwright + `axe-core` audit, keyboard-only navigation suite, and high-contrast (`forced-colors: active`) check before `@tessera-ui/registry` permits `status: "stable"`.

### 3.8 How Versions and Migrations Are Handled
- **NPM Consumers:** Standard SemVer managed via **Changesets**, with deprecation warnings in dev mode one minor version before breaking changes and codemods (`npx @tessera-ui/cli migrate`).
- **Source-Copy Consumers:** `.tessera/lock.json` records `{ component, version, files: { path, sha256 } }` at installation time.
  - `tessera diff <component>` compares the user's current local file against the base registry snapshot and the latest registry release.
  - `tessera update <component>` performs a 3-way AST/line merge, cleanly updating untouched regions while flagging conflicts interactively if the user edited the exact lines modified upstream.

### 3.9 How Components Work Without JavaScript-Dependent Animation
- `@tessera-ui/primitives` includes a lightweight **Presence State Machine** (`<Presence present={open}>`):
  1. When `present` becomes `false`, `Presence` transitions `data-state` from `"open"` to `"closing"`.
  2. It inspects `getComputedStyle(el)` for active CSS animations or transitions (`animationName !== 'none'` or `transitionDuration !== '0s'`).
  3. If CSS animations/transitions exist, it waits for `animationend` / `transitionend` (with a safety timeout equal to `duration + 50ms`) before unmounting the DOM node.
  4. If `prefers-reduced-motion: reduce` is active OR no CSS animation/transition is defined, it unmounts **immediately on the next microtask**—guaranteeing zero hung dialogs or invisible blocking overlays.

### 3.10 How the Ecosystem Can Grow Without Architectural Rewrites
- **Federated Registry Protocol:** `tessera.json` supports multiple namespaced registries (`registries: { "@acme": "https://ui.acme.com/r/{type}/{name}.json" }`). Any team can publish third-party blocks, themes, or industry-specific components compatible with `tessera add @acme/billing-table`.
- **Decoupled Adapter Interfaces:** Both **Motion** (`MotionAdapter`) and **Icons** (`IconAdapter`) use context-injectable adapter contracts. Future React 20 View Transitions API or Web Animations API (WAAPI) adapters plug into `MotionSlot` without changing a single component file.
- **Framework-Agnostic Token & Registry Contracts:** Because `@tessera-ui/tokens` emits W3C DTCG JSON and `@tessera-ui/registry` emits standard JSON schemas, future expansions (e.g., native Web Components or React Native token sync) reuse the exact token and documentation infrastructure.

---

## 4. Architectural Risks & Mitigation Matrix

| Risk | Severity | Likelihood | Mitigation Strategy |
| :--- | :---: | :---: | :--- |
| **AST Source-Copy Drift** (canonical components use internal helpers that break when copied out of monorepo) | High | Medium | Enforce a strict lint rule (`no-restricted-monorepo-imports`) on `packages/components`; test every copied component inside an isolated ephemeral Vite + Next.js fixture in CI. |
| **Dual-Styling Divergence** (Tailwind classes and standalone `.css` fallback drift out of sync) | High | Medium | Derive both Tailwind v4 `@theme` tokens and standalone CSS variables from the single `@tessera-ui/tokens` build; run visual snapshot tests on both Tailwind and Non-Tailwind test harnesses in CI. |
| **React 19 vs. React 18 Ecosystem Compatibility** | Medium | High | Target React 19 (`ref` as prop) cleanly as primary, and provide a documented `@tessera-ui/cli` transform flag (`--react18-compat`) or thin compatibility shim if enterprise adopters remain on React 18.3. |
| **CSS `@starting-style` Browser Edge Cases** | Medium | Medium | Wrap `@starting-style` inside progressive `@supports` / `@keyframes` fallbacks in `@tessera-ui/themes` so Safari/Firefox/Chrome versions behave deterministically during enter transitions. |
| **Tailwind v4 vs. v3 Consumer Split** | Medium | High | Ship native Tailwind v4 CSS-first `@theme` config alongside an optional Tailwind v3 `preset.cjs` bridge generated from `@tessera-ui/tokens`. |
| **AI Studio Host Container vs. Monorepo Build Tooling** | Medium | Certain | Maintain clear separation: root `package.json` & Vite entry host the Playground/Docs preview on port 3000 aliasing `@tessera-ui/*` directly to workspace `packages/*/src`, while `pnpm-workspace.yaml` + `turbo.json` orchestrate multi-package builds & publishing. |
