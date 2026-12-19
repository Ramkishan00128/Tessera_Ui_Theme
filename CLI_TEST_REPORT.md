# CLI & Registry Test Report

This report summarizes the automated unit, integration, security, Commander.js CLI, and 6-project real-world acceptance tests verified for Phase 8.

## 1. Suite Breakdown (Observed Results)

| Suite | File | Scope | Result |
| --- | --- | --- | --- |
| Registry Schema & Security | `packages/registry-schema/tests/schema.test.ts` | Zod v2 manifests, v1→v2 migration, traversal & symlink confinement, SHA-256 verification, HTTPS/host allowlist, package name & template scanning | **3/3 passed** |
| Dependency Resolver | `packages/dependency-resolver/tests/resolver.test.ts` | SemVer 2.0.0 range resolution, transitive topological install ordering, circular dependency cycle detection | **3/3 passed** |
| Project Detector | `packages/project-detector/tests/detector.test.ts` | Framework detection (`react-vite`, `nextjs-app`, `nextjs-pages`), TS vs JS, `src/` layout, Tailwind v4/v3/CSS standalone, `tsconfig`/`jsconfig` alias extraction | **3/3 passed** |
| Static Registry Generator & Loader | `packages/registry/tests/registry.test.ts` | 113-item catalog validation, SHA-256 manifest verification, channel/tag search, legacy v1 adapter compatibility | **4/4 passed** |
| Transactional Installer | `packages/installer/tests/installer.test.ts` | `copy-source` TypeScript install + CSS wiring, TS→JS ESBuild JSX transpilation, conflict skip vs overwrite, transactional rollback & `.tessera/lock.json` integrity | **4/4 passed** |
| Commander.js CLI Engine | `packages/cli/tests/cli.test.ts` | End-to-end `init`, `search`, `info`, `list`, `inspect`, `add`, `validate`, `doctor`, `update`, `--dry-run`, and `--skip-install` | **5/5 passed** |
| Workspace Integration | `tests/integration/workspace.integration.test.tsx` | Workspace package exports, theme CSS registry consistency, end-to-end component rendering | **3/3 passed** |
| 6-Project Acceptance Matrix | `tests/acceptance/sample-projects.test.ts` | Compiled binary (`packages/cli/dist/bin.mjs`) execution, build/typecheck, CSS wiring, and React SSR HTML verification across 6 isolated temp projects | **6/6 passed** |

- **Phase 8 + Integration Subtotal**: **8/8 test files, 31/31 tests passed** (`32.33s`)
- **Full Monorepo Suite (`npm run test`)**: **29/29 test files, 143/143 tests passed** (`80.94s`)

## 2. 6-Project Acceptance Matrix Details

Each project was scaffolded inside an isolated `os.tmpdir()` workspace linking workspace `node_modules` for offline compiler/bundler execution, exercised via the compiled `packages/cli/dist/bin.mjs` subprocess (`init --yes`, `add ... --yes --skip-install`, `validate`, `doctor`), and cleaned up automatically after verification:

1. **Project A — React + Vite + TypeScript**: Installed `button`, `input`, `data-table`, `spotlight-card`, `theme-midnight`. Verified `tsc --noEmit`, `vite build` (`dist/index.html`), and React SSR render of `DemoPage`.
2. **Project B — React + Vite + JavaScript**: Detected `language: js`, transpiled `.tsx`/`.ts` files to `.jsx`/`.js` via ESBuild (`jsx: 'preserve'`), verified `vite build` and React SSR render.
3. **Project C — Next.js App Router + TypeScript**: Detected `nextjs-app` and `src/app/globals.css`, installed components + `magnetic-button` + `theme-obsidian`, verified `tsc --noEmit`, CSS bundling via `esbuild`, and React SSR render of `'use client'` page.
4. **Project D — Next.js Pages Router**: Detected `nextjs-pages` without `src/` root, installed components + `perspective-card` + `theme-glass`, verified `tsc --noEmit`, CSS bundling via `esbuild`, and React SSR render of `pages/index.tsx`.
5. **Project E — React + Vite + Tailwind CSS v4**: Detected `@tailwindcss/vite` (`tailwind-v4`), preserved `@import "tailwindcss";` as the first directive in `src/index.css` above `@import "./styles/tessera-tokens.css";`, verified `tsc --noEmit`, `vite build`, and React SSR render.
6. **Project F — Next.js with Tailwind CSS v3**: Detected `tailwindcss: ^3.4.17` + `tailwind.config.js` (`tailwind-v3`), inserted `@import "../styles/tessera-tokens.css";` before `@tailwind base;` in `src/app/globals.css`, verified `tsc --noEmit` and React SSR render.

*Note on Next.js verification scope*: Temporary Next.js sample fixtures validated TypeScript compilation (`tsc --noEmit`), stylesheet resolution (`esbuild` CSS bundle on Projects C & D / ordered CSS directive check on Project F), and React 19 server rendering (`renderToStaticMarkup` from ESBuild-bundled `.tsx` entrypoints) rather than launching a full `next build` server.
