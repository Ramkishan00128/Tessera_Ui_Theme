# Distribution Strategy — Tessera UI

Tessera UI eliminates the forced choice between **managed npm packages** and **copy-paste source ownership**. A single canonical component codebase produces both versioned npm artifacts and AST-transformed local source files via `@tessera-ui/registry` and `@tessera-ui/cli`.

---

## 1. Three Supported Consumption Models

Consumers choose their model in `tessera.json` during `npx @tessera-ui/cli init`:

| Mode | How Components Live | How Primitives/Tokens Live | Best For |
| :--- | :--- | :--- | :--- |
| **`npm-full`** | Installed via `@tessera-ui/components` or `@tessera-ui/react` | Installed via npm | Enterprise teams, design systems consumers, rapid SemVer upgrades |
| **`npm-hybrid`** *(Recommended)* | Copied into `src/components/ui/*` via CLI | `@tessera-ui/primitives`, `@tessera-ui/tokens` via npm | Product teams wanting full markup/styling control while keeping ARIA/focus fixes upgradable via npm |
| **`copy-source`** | Copied into `src/components/ui/*` via CLI | Copied into `src/components/primitives/*` + CSS vars | Zero-external-UI-package ownership, strict security audit environments |

---

## 2. Canonical Registry Schema (`@tessera-ui/registry`)

The registry build script parses `packages/components/src/` and emits static, CDN-cacheable JSON endpoints at `/r/`:

- `/r/index.json` — Catalog index (names, categories, descriptions, statuses, tags, RSC flags).
- `/r/components/<name>.json` — Full component manifest:
  ```json
  {
    "name": "dialog",
    "version": "1.0.0",
    "category": "overlays",
    "rscSafe": false,
    "motionTier": "tier-1-css",
    "npmDependencies": ["@floating-ui/dom"],
    "registryDependencies": ["button", "presence"],
    "props": [
      { "name": "open", "type": "boolean", "required": false, "description": "Controlled open state." }
    ],
    "files": [
      { "path": "dialog/Dialog.tsx", "target": "overlays/Dialog.tsx", "content": "...", "sha256": "..." },
      { "path": "dialog/Dialog.css", "target": "overlays/Dialog.css", "content": "...", "sha256": "..." }
    ]
  }
  ```
- `/r/themes/<name>.json` — Theme tokens, Tailwind v4 `@theme` mapping, and standalone CSS variables.
- `/r/blocks/<name>.json` — Multi-file composed patterns (`auth-card`, `command-search`).

---

## 3. CLI Architecture (`@tessera-ui/cli` / `tessera`)

### 3.1 Commands
- `tessera init` — Detects framework (Next.js App Router, Vite, Remix, Astro), Tailwind version (v4, v3, or None), and package manager (`pnpm`, `bun`, `yarn`, `npm`). Writes `tessera.json`, injects theme CSS variables, and configures path aliases.
- `tessera add <names...>` — Resolves transitive `registryDependencies`, fetches JSON manifests, runs AST source transforms, writes files, records SHA-256 hashes in `.tessera/lock.json`, and installs missing npm deps.
- `tessera diff [name]` — Compares modified local files against the exact base version recorded in `.tessera/lock.json` and the latest upstream registry version.
- `tessera update [name]` — Performs a 3-way structural merge, preserving local styling tweaks while applying upstream bugfixes and ARIA updates.
- `tessera theme <preset>` — Switches or imports a custom theme JSON exported from the web **Theme Studio**.
- `tessera doctor` — Audits project for missing CSS layers, mismatched React versions, broken `'use client'` boundaries, or stale `.tessera/lock.json` entries.

### 3.2 AST Source Transformation Pipeline
When writing files in `npm-hybrid` or `copy-source` mode, the CLI transforms canonical TypeScript ASTs deterministically:
1. **Alias Rewriting:** `@tessera-ui/primitives` -> `@/components/primitives` (in `copy-source`) or preserved (in `npm-hybrid`).
2. **Styling Mode Adaptation:**
   - `tailwind-v4`: Preserves Tailwind utility classes + semantic classes; strips standalone `.css` fallback import if user prefers pure Tailwind.
   - `css-standalone`: Preserves `.css` import + semantic `ts-*` classes; strips Tailwind utility strings cleanly.
3. **Motion Mode Adaptation:**
   - `css-only`: Keeps `<MotionSlot>` CSS-only behavior (zero `motion` dependency).
   - `none`: Unwraps `<MotionSlot>` wrapper nodes cleanly for zero-animation minimal output.

---

## 4. NPM Packaging & Tree-Shaking Strategy

- **Granular Entry Points:** `@tessera-ui/components` exposes both root barrel exports and individual subpath exports (`@tessera-ui/components/button`, `@tessera-ui/components/dialog`).
- **`sideEffects` Declaration:** `"sideEffects": ["**/*.css"]` allows Vite, Webpack, Turbopack, and Rollup to eliminate 100% of unused JS modules.
- **RSC Directive Integrity:** Bundled `.mjs` files retain `'use client'` at module top for interactive components, while non-interactive exports (`Card`, `Badge`, `Stack`, `Text`) remain pure Server Components.

---

## 5. Versioning, Deprecation & Migration Protocol

- **SemVer + Changesets:** All npm packages release via Changesets with automated changelogs.
- **Registry Pinning:** Consumers can pin `tessera.json` to a registry channel (`latest`, `v1`, or an explicit SHA/URL) so builds remain reproducible.
- **Codemods:** Major breaking API changes ship with `tessera migrate <codemod>` AST scripts (e.g., renaming a prop across all local TSX files automatically).
