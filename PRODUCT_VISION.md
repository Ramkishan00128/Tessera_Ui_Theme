# Product Vision — Tessera UI

**Product Name:** Tessera UI (`@tessera-ui/*`)
**Category:** Full-Stack React Design System, Primitive Engine, Motion System & Distribution Ecosystem
**Status:** Phase 0 — Architecture & Specification

---

## 1. Executive Summary

Modern React UI engineering suffers from a painful false dichotomy. Teams are forced to choose between:

1. **Copy-paste Tailwind kits** (fast ownership, great initial velocity, brittle upgrades, fragmented accessibility, animation bolt-ons, Tailwind lock-in), or
2. **Monolithic npm component libraries** (unified upgrades, heavy bundle sizes, rigid styling overrides, opinionated CSS-in-JS runtimes, sluggish adaptation to React Server Components).

**Tessera UI** resolves this dichotomy by unifying five capabilities into a single cohesive developer product:

1. **Headless, Zero-Compromise Accessibility Primitives** (`@tessera-ui/primitives`) engineered natively for React 19, SSR, and React Server Components (RSC).
2. **A Dual-Track Distribution Model** (both **NPM packages** and **AST-transformed source-copy ownership** generated from the exact same canonical source).
3. **A Progressive CSS-First Motion Engine** (`@tessera-ui/motion`) where CSS `@starting-style`, discrete transitions, and `linear()` spring physics work out of the box with zero JS animation overhead, while optionally unlocking full gesture/layout physics via a lazy-loaded `motion` adapter.
4. **A Perceptually Uniform OKLCH Token & Theme Architecture** (`@tessera-ui/tokens`, `@tessera-ui/themes`) supporting Tailwind CSS v4, Tailwind v3, and pure standalone CSS without forcing Tailwind as a hard dependency.
5. **A Unified Metadata Registry** (`@tessera-ui/registry`) powering the CLI (`tessera`), documentation site, live Playground, and interactive Theme Studio from one source of truth.

---

## 2. Target Personas & Jobs-to-be-Done

| Persona | Primary Pain Today | What Tessera UI Delivers |
| :--- | :--- | :--- |
| **Product Engineer (Startup / SaaS)** | Spends days stitching Radix, Tailwind, Motion, and custom focus traps; dreads upgrading copy-pasted components. | `npx @tessera-ui/cli init` delivers accessible, animated, themeable components in seconds—with `tessera diff` for safe 3-way upgrades. |
| **Design Systems Lead (Scale-up / Enterprise)** | Needs strict token governance, WCAG AA/AAA compliance, RSC support, and npm versioning without fighting CSS-in-JS runtime penalties. | Versioned `@tessera-ui/*` npm packages with zero runtime CSS-in-JS, W3C DTCG tokens, and CI-enforced accessibility contracts. |
| **Creative / Brand Frontend Developer** | Wants high-craft micro-interactions (Magic UI / Aceternity flair) without sacrificing keyboard navigation, screen readers, or Lighthouse scores. | Tactile, physics-calibrated motion built directly onto accessible state machines, respecting `prefers-reduced-motion` by default. |
| **Library Author / Agency** | Rebuilds component registries and docs sites for every client or internal design system. | Open registry schema (`registry.schema.json`) allowing custom themed registries to reuse Tessera's CLI and documentation tooling. |

---

## 3. Distinctive Design Philosophy: "Architectural Tactility"

Tessera UI rejects both sterile enterprise flatness and over-decorated neon AI aesthetics. Its visual identity—**Architectural Tactility**—is built on four pillars:

1. **Structural Clarity:** Surfaces use deliberate tonal elevation, crisp `1px` hairline borders with subtle optical top highlights, and generous proportional whitespace.
2. **Perceptual Color Precision (OKLCH):** All palettes operate in OKLCH space so lightness and chroma remain consistent across hues, enabling mathematically predictable contrast ratios across light, dark, and custom brand themes.
3. **Purposeful Physics:** Motion communicates causality and spatial relationships (e.g., origin-aware popovers, spring-damped drawers, tactile button press compression), never gratuitous distraction.
4. **Adaptive Density:** First-class `density` context (`compact`, `comfortable`, `spacious`) scales hit targets, paddings, and typography cohesively without custom overrides.

---

## 4. Product Pillars & Non-Negotiable Principles

- **Ownable or Managed — Your Choice:** Never lock a team into copy-paste-only or npm-only. Support seamless migration between copy-source, hybrid (primitives via npm, styled components in repo), and full npm consumption.
- **RSC-Native by Design:** Static containers, layout primitives, typography, and token stylesheets never require `'use client'`. Interactive boundaries are pushed to the smallest possible leaf nodes.
- **Zero Mandatory Tailwind Lock-in:** Tailwind CSS v4 is a first-class citizen, but every component also exports pre-compiled, tree-shakeable CSS layers (`--ts-*` variables) usable in Vanilla CSS, CSS Modules, Vite, Next.js, or Remix without Tailwind installed.
- **No Broken States Without JS Motion:** If a user sets `motion="none"`, omits the JS physics adapter, or enables OS `prefers-reduced-motion`, every dialog, menu, toast, and accordion still mounts, animates via CSS (or switches instantly), and unmounts cleanly.
- **Single Source of Truth:** Documentation prop tables, interactive Playground controls, CLI templates, and Theme Studio CSS exports all read directly from `@tessera-ui/registry`. Drift between docs and code is structurally impossible.

---

## 5. Success Metrics (12-Month Horizon)

| Dimension | Target Metric |
| :--- | :--- |
| **Bundle Efficiency** | Core `Button` + `tokens` CSS < 3.5 KB gzipped; interactive `Dialog` primitive < 6 KB gzipped (0 KB JS animation required). |
| **Accessibility** | 100% of stable components pass automated `axe-core` (0 violations), keyboard navigation matrices, and screen-reader verification in CI. |
| **Upgrade Safety** | `tessera diff` & 3-way AST merge resolves >= 90% of upstream component updates cleanly on modified local files. |
| **SSR / RSC Readiness** | 0 hydration mismatch warnings in Next.js App Router SSR streaming and React 19 strict mode. |
| **Developer Onboarding** | Time from empty Next.js/Vite repo to themed, accessible interactive component < 90 seconds via CLI. |
