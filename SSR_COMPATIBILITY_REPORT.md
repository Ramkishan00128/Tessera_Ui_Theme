# SSR & React Server Components (RSC) Compatibility Report — Tessera UI

---

## 1. Browser API Safety Audit

All DOM/browser globals (`window`, `document`, `localStorage`, `matchMedia`, `ResizeObserver`, `IntersectionObserver`, `requestAnimationFrame`) across `packages/core`, `packages/hooks`, `packages/primitives`, `packages/motion`, `packages/themes`, and `packages/components` are confined to:
- `useEffect` / `useLayoutEffect` (guarded via `useSafeLayoutEffect` or SSR effect skipping)
- Event handlers (`onPointerMove`, `onClick`, `onKeyDown`)
- `useSyncExternalStore` server snapshot fallbacks (`Portal`)
- Explicit `typeof window !== 'undefined'` and `typeof document !== 'undefined'` guards

No module top-level code evaluates browser-only globals on import.

---

## 2. `'use client'` Directive Classification

Verified automatically against built `packages/*/dist/*.mjs` bundles in `tests/packaging/package-ecosystem.test.ts`:

- **Server-Renderable (RSC-Safe, NO `'use client'`)**:
  - `@tessera-ui/components/badge`
  - `@tessera-ui/components/separator`
  - `@tessera-ui/components/layout` (`Box`, `Container`, `Flex`, `Grid`, `Stack`)
  - `@tessera-ui/components/typography` (`Heading`, `Text`, `Code`, `Caption`, `Label`)
  - `@tessera-ui/tokens` & `@tessera-ui/themes` (`getThemeInitScript`, `resolveThemePreset`, CSS files)

- **Client Boundaries (`'use client'` emitted at line 1 of compiled `.mjs`)**:
  - `@tessera-ui/core`, `@tessera-ui/hooks`, `@tessera-ui/motion`, `@tessera-ui/primitives`
  - Interactive subpaths: `@tessera-ui/components/button`, `icon-button`, `card`, `avatar`, `skeleton`, `spinner`, `progress`, `accordion`, `input`, `textarea`, `checkbox`, `radio-group`, `switch`, `select`, `combobox`, `slider`, `date-picker`, `form-field`, `tabs`, `navigation`, `dialog`, `alert-dialog`, `drawer`, `popover`, `tooltip`, `toast`, `alert`, `rhf`, `data-table`, `spotlight-card`, `data`, `interactions`, `charts`, `signature`.

---

## 3. Pure Node SSR Verification

`tests/packaging/package-ecosystem.test.ts` and `tests/acceptance/npm-tarballs.test.ts` (Cases A, C, D) execute `react-dom/server` `renderToStaticMarkup` inside a pure Node environment (`@vitest-environment node`, `typeof window === 'undefined'`) against the **built and packed** packages:
- `TesseraProvider`, `getThemeInitScript`, `Badge`, `Button`, `Card`, `Input`, `Tabs`, `SpotlightCard`, `DataTable`, and `BarChart` all render valid HTML markup with zero runtime or hydration-blocking errors.

*Note on Next.js verification scope*: Real Next.js App Router (`app/page.tsx` + `'use client'` `app/dashboard.tsx`) and Pages Router (`pages/_app.tsx` + `pages/index.tsx`) patterns were verified using strict `tsc --noEmit`, directive inspection on the packed `.tgz` `dist/` files, `esbuild` server bundling, and Node `renderToStaticMarkup`. A live `next build` server process is not installed in the monorepo dependencies and remains unexecuted locally.
