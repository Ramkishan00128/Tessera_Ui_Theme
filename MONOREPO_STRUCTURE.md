# Monorepo Structure — Tessera UI

Tessera UI uses **pnpm workspaces** and **Turborepo** to manage independent libraries, tooling, documentation applications, and automated verification suites from a single repository.

---

## 1. Directory Topology

```text
tessera-ui/
├── .github/
│   └── workflows/
│       ├── ci.yml                  # Typecheck, lint, unit, a11y, visual regression, build
│       └── release.yml             # Changesets npm publish + registry CDN deploy
├── .changeset/                     # SemVer release coordination across packages
├── apps/
│   ├── web/                        # Primary Docs, Interactive Playground & Theme Studio
│   │   ├── src/
│   │   │   ├── routes/             # Docs pages, Component Playground, Theme Studio, Blocks
│   │   │   ├── components/         # Live code sandbox, AST prop table renderer, token inspector
│   │   │   └── generated/          # Consumes @tessera-ui/registry JSON outputs
│   │   └── package.json
│   └── test-harness/               # Isolated verification fixtures (Tailwind v4, Pure CSS, RSC)
│       ├── fixture-tw4/            # Verifies copy-pasted components with Tailwind v4
│       ├── fixture-css/            # Verifies npm + standalone CSS without Tailwind
│       └── fixture-nextjs-rsc/     # Verifies SSR streaming, zero FOUC, and 'use client' boundaries
├── packages/
│   ├── tokens/                     # @tessera-ui/tokens — DTCG source, OKLCH math, CSS/TW generators
│   │   ├── src/
│   │   │   ├── scales/             # Color (OKLCH), spacing, typography, radius, elevation, motion
│   │   │   ├── semantic/           # Light, dark, high-contrast semantic mappings
│   │   │   ├── validators/         # APCA / WCAG contrast assertions
│   │   │   └── generators/         # Emit css-vars.css, tailwind-v4.css, tokens.ts, dtcg.json
│   │   └── package.json
│   ├── themes/                     # @tessera-ui/themes — Curated theme presets & base styles
│   │   ├── src/
│   │   │   ├── presets/            # architect.css, editorial.css, midnight.css, high-contrast.css
│   │   │   ├── base.css            # Optional minimalist reset & focus-ring rules
│   │   │   └── runtime.ts          # SSR-safe theme cookie/script + runtime CSS var serializer
│   │   └── package.json
│   ├── primitives/                 # @tessera-ui/primitives — Unstyled accessible behavioral core
│   │   ├── src/
│   │   │   ├── core/               # Slot, Portal, Presence, FocusScope, ScrollLock, VisuallyHidden
│   │   │   ├── hooks/              # useControllableState, useRovingFocus, useId, useOutsideClick
│   │   │   ├── overlay/            # Dialog, Popover, Tooltip, Sheet, AlertDialog (Floating UI)
│   │   │   ├── navigation/         # Tabs, Accordion, Menu, DropdownMenu, Command
│   │   │   ├── inputs/             # Checkbox, Switch, RadioGroup, Select, Slider, Combobox
│   │   │   └── feedback/           # ToastManager, Progress, LiveRegion
│   │   └── package.json
│   ├── motion/                     # @tessera-ui/motion — CSS-first engine + optional physics adapter
│   │   ├── src/
│   │   │   ├── core/               # MotionProvider, MotionSlot, useReducedMotion, springs.css
│   │   │   ├── presets/            # Kinetic presets (tactilePress, springPop, magnetic, KineticText)
│   │   │   └── adapters/
│   │   │       └── framer.ts       # Subpath export (@tessera-ui/motion/framer) wrapping LazyMotion
│   │   └── package.json
│   ├── components/                 # @tessera-ui/components — Canonical styled components
│   │   ├── src/
│   │   │   ├── utils/              # tv.ts (tiny class-variance helper), cx.ts
│   │   │   ├── primitives/         # Button, Badge, Kbd, Avatar, Separator, Card, Skeleton
│   │   │   ├── forms/              # Input, Textarea, Select, Switch, Checkbox, Slider, Field
│   │   │   ├── overlays/           # Dialog, Drawer, Popover, Tooltip, CommandPalette, Toast
│   │   │   ├── navigation/         # Tabs, Accordion, Breadcrumb, DropdownMenu, Pagination
│   │   │   ├── data/               # Table, DataTable, StatCard, Timeline
│   │   │   ├── kinetic/            # SpotlightCard, KineticText, Dock, Marquee, MagneticButton
│   │   │   └── index.ts            # Barrel with sideEffects preserved
│   │   └── package.json
│   ├── react/                      # @tessera-ui/react — Unified umbrella entry package
│   ├── registry/                   # @tessera-ui/registry — AST extractor, schema, static JSON builder
│   │   ├── src/
│   │   │   ├── schema.ts           # Zod/TS registry schemas
│   │   │   ├── extract.ts          # TS Compiler API prop & dependency extractor
│   │   │   └── build.ts            # Emits /r/*.json + integrity hashes
│   │   └── package.json
│   ├── cli/                        # @tessera-ui/cli — `tessera` command-line tool
│   │   ├── src/
│   │   │   ├── commands/           # init, add, diff, update, theme, doctor, migrate
│   │   │   ├── transforms/         # AST import rewriter, motion stripper, TW/CSS adapter
│   │   │   └── utils/              # lockfile (.tessera/lock.json), pm-detector, fetcher
│   │   └── package.json
│   └── config/                     # Internal workspace tooling (not published)
│       ├── eslint-config/
│       └── tsconfig/
├── pnpm-workspace.yaml
├── turbo.json
└── package.json
```

---

## 2. Host Environment Integration (AI Studio Runtime Bridge)

The AI Studio container manages a live Vite preview server at the workspace root (`/package.json`, `/vite.config.ts`, `/index.html`, `/src/`). To maintain 100% compatibility with **both** standard pnpm+Turborepo monorepo workflows and the live container runtime:

1. **Root Preview Shell (`/src/*`):** The root Vite application serves the **Tessera UI Documentation, Interactive Playground, and Theme Studio** on port `3000` (`npm run dev` / `npm run build`).
2. **Workspace Aliasing in Vite & TSConfig:** Root `vite.config.ts` and `tsconfig.json` resolve `@tessera-ui/*` directly to `./packages/*/src` (with prebuilt token/registry artifacts synced via workspace scripts), enabling instantaneous Vite compilation of live workspace components without publishing to npm first.
3. **Turborepo Task Graph (`turbo.json`):** Orchestrates package builds in strict topological order when running full workspace builds, CLI tests, or registry extraction:

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build:tokens": {
      "outputs": ["dist/**", "generated/**"]
    },
    "build": {
      "dependsOn": ["^build", "build:tokens"],
      "outputs": ["dist/**"]
    },
    "build:registry": {
      "dependsOn": ["build:tokens", "@tessera-ui/components#typecheck"],
      "outputs": ["dist/r/**"]
    },
    "typecheck": {
      "dependsOn": ["^build"]
    },
    "test": {
      "dependsOn": ["build"]
    },
    "test:a11y": {
      "dependsOn": ["build"]
    }
  }
}
```

---

## 3. Package Build & Export Strategy

Every publishable package (`tokens`, `themes`, `primitives`, `motion`, `components`, `react`, `registry`, `cli`) obeys strict packaging hygiene:

- **ESM-First with Types:** `"type": "module"`, `"exports"` map with explicit `"types"` before `"import"`, `"sideEffects": ["**/*.css"]` so bundlers aggressively tree-shake unused components.
- **Granular Subpath Exports:** Consumers importing `@tessera-ui/components/dialog` load only Dialog + Portal + FocusScope—never `DataTable` or `KineticText`.
- **Directives Preservation:** `tsup` uses `esbuild` banner/directive preservation so `'use client'` remains at line 1 of interactive component chunks.
- **Workspace Protocol:** Internal dependencies specify `"workspace:*"`, automatically resolved to exact SemVer ranges by `pnpm publish` / Changesets on release.
