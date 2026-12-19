# Framework & Styling Compatibility Matrix

`@tessera-ui/project-detector` and `@tessera-ui/installer` automatically adapt installed source files, extensions, imports, and stylesheets across React, Vite, and Next.js project topologies.

## 1. Detected Project Matrix

| Project Stack | Framework Token | Language | Styling Wiring | Verified Acceptance |
| :--- | :--- | :--- | :--- | :--- |
| React + Vite + TypeScript | `react-vite` | `ts` (`.tsx`/`.ts`) | `src/index.css` `@import` wiring | Typecheck (`tsc`) + `vite build` + SSR render |
| React + Vite + JavaScript | `react-vite` | `js` (`.jsx`/`.js`) | `src/index.css` `@import` wiring | `esbuild` TS-strip + `vite build` + SSR render |
| Next.js App Router + TypeScript | `nextjs-app` | `ts` (`.tsx`/`.ts`) | `src/app/globals.css` / `app/globals.css` (`'use client'` preserved) | `tsc --noEmit` + CSS bundle + SSR render |
| Next.js Pages Router | `nextjs-pages` | `ts` / `js` | `styles/globals.css` (supports flat root or `src/`) | `tsc --noEmit` + CSS bundle + SSR render |
| React + Vite + Tailwind CSS v4 | `react-vite` | `ts` / `js` | Preserves `@import "tailwindcss";` first, inserts Tessera `@import` lines immediately below | `tsc --noEmit` + `@tailwindcss/vite` `vite build` + SSR render |
| Next.js + Tailwind CSS v3 | `nextjs-app` / `nextjs-pages` | `ts` / `js` | Inserts Tessera `@import` lines before `@tailwind base;` per CSS spec | `tsc --noEmit` + SSR render |

## 2. Language & Alias Adaptation

- **TypeScript Projects**: Strips `.ts`/`.tsx` extensions from relative imports so strict `"moduleResolution": "bundler"` projects without `allowImportingTsExtensions` compile cleanly.
- **JavaScript Projects**: Converts `.tsx` -> `.jsx` and `.ts` -> `.js` via `esbuild.transformSync(..., { jsx: 'preserve' })`, preserving `'use client'` directives and clean ESM exports.
- **Path Aliases**: Reads `compilerOptions.paths` from `tsconfig.json` or `jsconfig.json` (supporting comments and trailing commas) and resolves custom prefixes (`@/*`, `~/*`, or relative roots).
