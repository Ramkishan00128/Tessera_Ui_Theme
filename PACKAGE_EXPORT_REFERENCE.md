# Package Export Reference — Tessera UI

Every package explicitly declares its public API in `"exports"` (plus `"./package.json"`). Deep internal file imports outside `"exports"` are intentionally blocked by Node.js and modern bundlers.

---

## 1. Foundation, Core & Tooling Packages

| Package | Subpaths | Files Resolved |
| :--- | :--- | :--- |
| `@tessera-ui/utils` | `.` | `./dist/index.mjs` (`.d.mts`) |
| `@tessera-ui/tokens` | `.`, `./css`, `./tailwind`, `./dtcg` | `./dist/index.mjs`, `./dist/tokens.css`, `./dist/tailwind-v4.css`, `./dist/dtcg.json` |
| `@tessera-ui/themes` | `.`, `./all.css`, `./modern-light.css`, `./modern-dark.css`, `./midnight.css`, `./aurora.css`, `./obsidian.css`, `./minimal.css`, `./editorial.css`, `./soft.css`, `./futuristic.css`, `./glass.css`, `./luxury.css`, `./expressive.css`, `./neon.css`, `./ocean.css`, `./forest.css`, `./sunset.css`, `./high-contrast.css` | `./dist/index.mjs` + 18 CSS theme stylesheets |
| `@tessera-ui/icons` | `.` | `./dist/index.mjs` (`.d.mts`) |
| `@tessera-ui/hooks` | `.` | `./dist/index.mjs` (`.d.mts`) |
| `@tessera-ui/core` | `.` | `./dist/index.mjs` (`.d.mts`) |
| `@tessera-ui/primitives` | `.`, `./dialog`, `./popover`, `./tooltip`, `./menu`, `./select`, `./tabs`, `./accordion`, `./checkbox`, `./radio-group`, `./switch`, `./combobox` | `./dist/*.mjs` (`.d.mts`) |
| `@tessera-ui/motion` | `.`, `./framer`, `./gsap` | `./dist/index.mjs`, `./dist/framer.mjs`, `./dist/gsap.mjs` |
| `@tessera-ui/registry-schema` | `.` | `./dist/index.mjs` (`.d.mts`) |
| `@tessera-ui/dependency-resolver` | `.` | `./dist/index.mjs` (`.d.mts`) |
| `@tessera-ui/project-detector` | `.` | `./dist/index.mjs` (`.d.mts`) |
| `@tessera-ui/registry` | `.` | `./dist/index.mjs` (`.d.mts`) |
| `@tessera-ui/installer` | `.` | `./dist/index.mjs` (`.d.mts`) |
| `@tessera-ui/cli` | `.` + `bin` (`tessera-ui`, `tessera`) | `./dist/index.mjs`, `./dist/bin.mjs` |

---

## 2. `@tessera-ui/components` Granular Subpath Exports (42 Entry Points)

Prefer granular subpath imports for minimal bundle size and clean Server/Client boundaries:

- **Root & Styles**: `.`, `./styles.css`, `./inventory`, `./package.json`
- **RSC-Safe Display & Layout**: `./badge`, `./separator`, `./layout`, `./typography`
- **Actions & Surfaces**: `./button`, `./icon-button`, `./card`, `./avatar`, `./skeleton`, `./accordion`
- **Forms**: `./input`, `./textarea`, `./checkbox`, `./radio-group`, `./switch`, `./select`, `./combobox`, `./slider`, `./date-picker`, `./form-field`, `./rhf` *(optional `react-hook-form` adapter)*
- **Navigation & Overlays**: `./tabs`, `./navigation`, `./dialog`, `./alert-dialog`, `./drawer`, `./popover`, `./tooltip`, `./toast`, `./alert`
- **Feedback**: `./spinner`, `./progress`
- **Advanced Suites**: `./data-table`, `./spotlight-card`, `./data`, `./interactions`, `./charts`, `./signature`

---

## 3. TypeScript Side-Effect CSS Imports

When importing `@tessera-ui/themes/*.css` or `@tessera-ui/components/styles.css` in TypeScript projects with `noUncheckedSideEffectImports` or `strict: true` (outside Vite's `vite/client` types), ensure your project includes a CSS module declaration (`next-env.d.ts` or `src/env.d.ts`):

```ts
declare module '*.css';
```
