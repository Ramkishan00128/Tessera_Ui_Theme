# Framework Compatibility Audit — Tessera UI

**Verification Basis:** `tests/acceptance/sample-projects.test.ts`, `tests/acceptance/npm-tarballs.test.ts`, and Phase 11 real `.tgz` consumer matrix `tests/acceptance/phase11-tarball-frameworks.test.ts`.

---

## 1. Compatibility Matrix

| Framework / Environment | Mode Tested | Verification Method | Classification |
| :--- | :--- | :--- | :--- |
| **React 19 + Vite (TypeScript)** | Tarball `.tgz` + CLI copy-source + subpath ESM | Real `npm pack` tarballs extracted without workspace symlinks, bundled with `esbuild`, rendered via `react-dom/server`; plus `examples/react-vite` full Vite build. | **Verified** |
| **React 19 + Vite (JavaScript `.jsx`)** | Plain JS without TypeScript or optional `motion`/`rhf` | Bundled `.jsx` entry importing packed `.tgz` tarballs (`@tessera-ui/core`, `motion`, `components`) and rendered cleanly in Node. | **Verified** |
| **Next.js App Router (RSC + Client)** | `'use client'` directives + RSC server token execution | `examples/nextjs-app` full `next build` passes (`turborepo`); Node server bundle from `.tgz` executes `resolveSemanticTokens` + `validateContrastPairs` with zero DOM globals; `dist/button.mjs` preserves `'use client'`. | **Verified** |
| **Next.js Pages Router** | Standard React SSR + client hydration | Verified in `tests/acceptance/sample-projects.test.ts` + `npm-tarballs.test.ts` SSR checks. | **Verified** |
| **Tailwind CSS v4** | `@import "tailwindcss"` + `@tessera-ui/tokens/css` | Root docs portal, `apps/docs`, and sample Vite Tailwind v4 fixture build cleanly with Tailwind v4 Vite plugin (`@tailwindcss/vite`). | **Verified** |
| **Tailwind CSS v3 / Standalone CSS** | PostCSS `@tailwind` directives + `@tessera-ui/components/styles.css` | Verified in `tests/acceptance/sample-projects.test.ts` CSS wiring + `@tessera-ui/themes/*.css` CSS var contract. | **Verified** |
| **Optional Peer Isolation** | Installing without `motion`, `gsap`, `react-hook-form`, `zod` (on `@tessera-ui/components`) | `tests/acceptance/phase11-tarball-frameworks.test.ts` compiles & renders without optional `motion`, `gsap`, `react-hook-form`, or `zod` in consumer dependencies. | **Verified** |
| **React 18 Legacy Consumers** | Peer range is `^19.0.0` (ref-as-prop architecture) | Intentional major requirement; CLI `react19-compat-audit` warns React 18 apps during migration. | **Not applicable** (requires React 19) |
