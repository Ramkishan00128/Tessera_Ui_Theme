# Architecture Decision Records (ADRs) — Tessera UI

This log captures foundational architectural decisions, alternatives evaluated, and concrete trade-offs accepted for Tessera UI.

---

## ADR-001: Single Canonical Source for Both NPM and Copy-Paste Distribution
- **Status:** Accepted
- **Context:** Teams want either managed npm upgrades (Mantine/MUI) or source ownership (shadcn/ui). Maintaining two separate codebases causes guaranteed feature and accessibility drift.
- **Decision:** Author components once in `packages/components/src/` following strict lintable conventions (no internal monorepo-only hacks). Compile to npm via `tsup`, and compile to registry JSON + AST-rewritten user files via `@tessera-ui/registry` and `@tessera-ui/cli`.
- **Consequences:** Slightly stricter authoring constraints on `packages/components` (e.g., internal utilities must live in a tiny exportable helper or be registered as a dependency), repaid by zero dual-maintenance cost.

## ADR-002: Own Headless Primitives (`@tessera-ui/primitives`) Over Wrapping Radix UI
- **Status:** Accepted
- **Context:** Wrapping `@radix-ui/react-*` ties Tessera to external release schedules, legacy `forwardRef` React 18 internals, version skew across 25+ micro-packages, and rigid `Presence` animation assumptions.
- **Decision:** Build `@tessera-ui/primitives` internally using `@floating-ui/dom` solely for anchor positioning math, while owning `FocusScope`, `RovingFocusGroup`, `DismissableLayer`, `Presence`, and ARIA state machines directly on React 19.
- **Consequences:** Higher initial engineering investment in Phase 2, repaid by unified APIs (`open` / `onOpenChange`, `data-state`), smaller bundle sizes, native React 19 refs, and deterministic CSS + JS exit lifecycles.

## ADR-003: CSS-First Progressive Motion with Optional `motion` Adapter
- **Status:** Accepted
- **Context:** Mandatory `motion` imports add ~34KB gzipped and block lightweight apps; pure CSS alone cannot express shared-element `layoutId` or gesture velocity drag.
- **Decision:** Components render `<MotionSlot>` from `@tessera-ui/motion` (~1.8KB core). By default, `<MotionSlot>` drives CSS `linear()` springs and `@starting-style` transitions via `data-state`. Wrapping the app in `<TesseraMotionProvider adapter={framerAdapter}>` dynamically lazy-loads `motion/react` `LazyMotion` (`domAnimation`).
- **Consequences:** Components require clean separation between DOM state (`Presence`) and animation presentation (`MotionSlot`), ensuring zero broken overlays when JS animation is absent.

## ADR-004: OKLCH Perceptual Tokens with Dual Tailwind v4 + Standalone CSS Delivery
- **Status:** Accepted
- **Context:** Hex/HSL color tokens suffer uneven perceived brightness across hues; pure Tailwind coupling excludes teams using Vanilla CSS, CSS Modules, or strict non-Tailwind stacks.
- **Decision:** Author tokens in W3C DTCG JSON using OKLCH coordinates (`@tessera-ui/tokens`), validating WCAG AA contrast at build time. Emit both Tailwind v4 `@theme inline` mappings and standalone `@layer tessera.components` stylesheets referencing `--ts-*` CSS variables.
- **Consequences:** No CSS-in-JS runtime overhead; full RSC compatibility; requires CI parity checks between Tailwind and standalone CSS outputs.

## ADR-005: React 19 Primary Target with Explicit RSC Leaf Boundaries
- **Status:** Accepted
- **Context:** Next.js App Router and React 19 are the modern baseline, and shipping `'use client'` on top-level barrels bloats client bundles unnecessarily.
- **Decision:** Target React 19 (`ref` as prop, native `useId`) across all workspace packages. Keep layout, typography, and static surfaces purely server-compatible without `'use client'`, isolating `'use client'` exclusively to interactive leaf modules.
- **Consequences:** Requires `tsup` directive preservation and RSC fixture testing in CI; optional `--react18-compat` CLI transform available if needed.

## ADR-006: Lockfile-Tracked 3-Way AST Upgrades for Copy-Paste Consumers
- **Status:** Accepted
- **Context:** Copy-paste libraries normally make future security/a11y updates painful once users edit local files.
- **Decision:** `@tessera-ui/cli` maintains `.tessera/lock.json` storing component versions and SHA-256 hashes of installed files, enabling `tessera diff` and 3-way structural `tessera update`.
- **Consequences:** Minor local metadata file (`.tessera/lock.json`) committed to consumer repos, enabling confident long-term ownership.

## ADR-007: TypeScript AST-Driven Single-Source Registry
- **Status:** Accepted
- **Context:** Manually documenting props, dependencies, and examples leads to documentation rot.
- **Decision:** `@tessera-ui/registry` uses the TypeScript Compiler API at build time to extract prop types, JSDoc, dependencies, and examples directly from canonical component source + `.meta.ts` files.
- **Consequences:** Docs site, Playground, Theme Studio, and CLI stay permanently synchronized with source code.

## ADR-008: Host Container Preview Bridge Inside Monorepo
- **Status:** Accepted
- **Context:** The AI Studio runtime runs `npm run dev` on port 3000 at the repository root, while the component ecosystem uses pnpm workspaces and Turborepo across `packages/*`.
- **Decision:** Root `vite.config.ts` and `tsconfig.json` alias `@tessera-ui/*` directly to workspace `packages/*/src` so the root preview app hosts the Docs, Playground, and Theme Studio seamlessly on port 3000 while preserving clean pnpm/Turbo package separation.
- **Consequences:** Zero port conflicts or extra proxy hops in the AI Studio preview environment while keeping every package independently buildable and publishable.
