# Package Architecture — Tessera UI

Tessera UI is structured as a 15-package production npm ecosystem inside the root npm workspace (`npm@10.9.9`, Node.js `>=22.0.0`, ESM-only `"type": "module"`). Every public package ships compiled JavaScript (`.mjs`), TypeScript declarations (`.d.mts`), source maps (`.mjs.map`), `README.md`, and Apache-2.0 licensing, validated by `publint` and `npm pack` integrity checks.

---

## 1. Layered Package Architecture

### Layer 0 — Foundation & Tokens
- **`@tessera-ui/utils`** (`0.1.0`): Zero-dependency styling and DOM helpers (`cx`, `tv`, `composeRefs`, `mergeProps`, `clamp`, `invariant`).
- **`@tessera-ui/tokens`** (`0.1.0`): W3C DTCG design token schema, OKLCH color math, WCAG contrast audit helpers, and CSS/Tailwind v4 generators (`./css`, `./tailwind`, `./dtcg`).

### Layer 1 — Runtime Capabilities
- **`@tessera-ui/themes`** (`0.1.0`): 17 curated OKLCH theme CSS files, Theme Studio schema v2.0.0 engine, inheritance/override resolver, and SSR flash-prevention script (`getThemeInitScript`).
- **`@tessera-ui/icons`** (`0.1.0`): Geometric inline SVG UI icons + `IconProvider` adapter (zero third-party icon runtime dependency).
- **`@tessera-ui/hooks`** (`0.1.0`): Accessible React hooks (`useControllableState`, `useReducedMotion`, `useMediaQuery`, `useSafeId`).
- **`@tessera-ui/core`** (`0.1.0`): `TesseraProvider`, density scaling, RTL direction, and scoped `--ts-comp-*` component overrides.

### Layer 2 — Primitives & Motion Engine
- **`@tessera-ui/primitives`** (`0.1.0`): Headless WAI-ARIA behavioral primitives (`Slot`, `Portal`, `Presence`, `FocusScope`, `DismissableLayer`, `RovingFocusGroup`, `Dialog`, `Popover`, `Tooltip`, `Menu`, `Select`, `Tabs`, `Accordion`, `Checkbox`, `RadioGroup`, `Switch`, `Combobox`). Modular subpaths for every widget primitive.
- **`@tessera-ui/motion`** (`0.1.0`): CSS-first 3-tier motion presets (`@starting-style`, `linear()` springs) with strictly optional `./framer` (`motion ^12.0.0`) and `./gsap` (`gsap ^3.12.0`) adapters.

### Layer 3 — UI Component Library
- **`@tessera-ui/components`** (`0.1.0`): Production-ready accessible components, forms, navigation, overlays, feedback, data surfaces (`DataTable`, `DataGrid`, `VirtualizedList`, `TreeView`), charts, and signature kinetic cards across **42 subpath exports** plus `./styles.css`. Optional `react-hook-form` bindings are isolated at `./rhf`.

### Layer 4 — Registry & CLI Tooling
- **`@tessera-ui/registry-schema`** (`0.1.0`): Zod v2.0.0 manifest & index schemas, SHA-256 verification, path-confinement security guards.
- **`@tessera-ui/dependency-resolver`** (`0.1.0`): SemVer solver and topological DAG resolver for registry items.
- **`@tessera-ui/project-detector`** (`0.1.0`): Framework, language (TS/JS), Tailwind v3/v4/standalone CSS, and package manager auto-detection.
- **`@tessera-ui/registry`** (`0.1.0`): Ships the bundled 113-item static `/registry/` catalog (`files: ["dist", "registry", "README.md"]`) plus loader and search engine.
- **`@tessera-ui/installer`** (`0.1.0`): Transactional installer supporting `copy-source`, `npm-hybrid`, and `npm-full` distribution modes with TypeScript-to-JavaScript stripping and rollback.
- **`@tessera-ui/cli`** (`1.0.0`): Executable `tessera-ui` / `tessera` Commander.js CLI (`init`, `add`, `search`, `info`, `list`, `inspect`, `doctor`, `validate`, `update`, `migrate`).

---

## 2. Build & Packaging Standards

| Standard | Enforcement |
| :--- | :--- |
| Module Format | Native ESM (`"type": "module"`, `.mjs` + `.d.mts`) compiled with `tsdown` |
| Source Maps | Emitted (`.mjs.map`) for all public modules |
| Package Surface | `"files": ["dist", "README.md"]` (`+ "registry"` on `@tessera-ui/registry`) — `src/` and `tests/` are never shipped |
| Validation | `publint` (`All good!` across all 15 packages) + `tooling/release-checks.mjs` |
| Internal Pinning | Explicit SemVer caret ranges (`"^0.1.0"`), never `"*"` or `"workspace:*"` |
| Publishing Config | `"publishConfig": { "access": "public", "provenance": true }` |
