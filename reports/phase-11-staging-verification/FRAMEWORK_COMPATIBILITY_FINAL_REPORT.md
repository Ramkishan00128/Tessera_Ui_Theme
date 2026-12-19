# Framework Compatibility Final Report — Tessera UI (Phase 11.5)

**Overall Classification:** **`PARTIALLY VERIFIED`** *(All `npm` workspace builds, Next.js `16.5.1` Turbopack, Vite + Tailwind CSS v4 `4.3.5`, `yarn 1.22.22`, `bun 1.4.5`, and isolated `.tgz` Node/SSR/RSC checks pass freshly in Phase 11.5; `pnpm` execution, live Tailwind CSS v3 PostCSS CLI compilation, and 4 pre-existing strictness errors inside untouched `packages/*/tests/**` remain unverified/pending)*

---

## 1. Compatibility & Toolchain Matrix (Phase 11.5 Verification)

| Target / Environment | Phase 11.5 Evidence Executed | Outcome | Classification |
| :--- | :--- | :--- | :--- |
| **React 19 + Vite (`examples/react-vite`)** | `npm run build:all` (`evidence/build-all.log`) + `sample-projects.test.ts` Projects A/B | Builds & renders cleanly | **`VERIFIED`** |
| **Next.js `16.5.1` App Router (`examples/nextjs-app`)** | `npm run build:all` (Next.js Turbopack static prerender + TS check) + `phase11-tarball-frameworks.test.ts` + `sample-projects.test.ts` Project C | Static & RSC token/client-leaf boundaries pass cleanly | **`VERIFIED`** |
| **Next.js Pages Router** | `sample-projects.test.ts` Project D (`init`, `add`, `validate`, `tsc`, `esbuild` SSR render) in `vitest` run | Passes; *doc note:* `guidesData.ts:218` omits `suppressHydrationWarning` on `<Html>` | **`VERIFIED`** |
| **Tailwind CSS v4 (`tailwindcss@4.3.5`)** | Root `npm run build` + `apps/docs` + `sample-projects.test.ts` Project E (`@tailwindcss/vite`) | Compiles cleanly with `@import "tailwindcss"` & `@tessera-ui/tokens/tailwind` | **`VERIFIED`** |
| **Tailwind CSS v3 (`tailwindcss@^3.x`) PostCSS CLI** | Inspected `sample-projects.test.ts:514-585` (`Project F`) + `npm-tarballs.test.ts` Test E | Config wiring (`@import` order), `tsc`, & `esbuild` pass, **but live PostCSS `tailwindcss@3` CLI compiler was not executed** (`tailwindcss@4.3.5` installed in repo) | **`NOT VERIFIED`** *(Live v3 CLI)* |
| **Real `.tgz` Isolated Consumer Matrix (`npm`)** | `npm run check:tarballs` (`15/15`) + `phase11-tarball-frameworks.test.ts` (`4/4`) + `npm-tarballs.test.ts` (`7/7`) | Extracts `.tgz` without workspace symlinks; TS, JSX, SSR, RSC token safety, optional peer exclusion pass | **`VERIFIED`** |
| **`pnpm` Package Manager** | `command -v pnpm` in `evidence/environment-and-cloudrun-probe.log` | `pnpm` binary is **MISSING** from container; `pnpm` CLI install not executed live | **`BLOCKED` / `NOT VERIFIED`** |
| **`yarn` (`1.22.22`) & `bun` (`1.4.5`)** | `yarn --version` (`1.22.22`), `bun --version` (`1.4.5`) present; `bun audit` ran clean in Phase 11 | Binaries present; isolated `yarn add ./pkg.tgz` smoke install not separately executed | **`PARTIALLY VERIFIED`** |
| **Package-Level Test Typechecking (`packages/*/tests/**`)** | Root `tsconfig.tests.json` covers `tests/**` (`exit 0`); earlier `packages/*/tests/**` typecheck check captured 5 TS errors | Root `tests/` passes (`VERIFIED`); `packages/components/tests/` & `packages/motion/tests/` contain pre-existing strictness mismatches | **`PARTIALLY VERIFIED`** |

---

## 2. Pre-Existing Strict-Mode Mismatches in Untouched Package Tests (`P3`)

Recorded directly from `npx tsc --noEmit -p tsconfig.tests.json` when run across `packages/*/tests/**` (untouched per Phase 11/11.5 narrow-scope boundaries):

1. `packages/components/tests/basic.test.tsx(133,28)`: `TS2322: Type '"h1"' is not assignable to type '"h2" | "h3" | "h4" | undefined'` (`<CardTitle as="h1">`).
2. `packages/components/tests/phase6-data.test.tsx(291,5)`: `TS2349: This expression is not callable. Type 'never' has no call signatures` (`observerCb` narrowed to `never` under `strict: true` inside `MockIO` callback closure).
3. `packages/motion/tests/motion.test.tsx(198,5)` & `(203,5)`: `TS2349: This expression is not callable` (`scheduleFn` / `rafCallback` closure narrowing).
4. `packages/motion/tests/motion.test.tsx(307,7)`: `TS2722: Cannot invoke an object which is possibly 'undefined'` (`cb` callback parameter in `vi.spyOn(mod.default, 'context')`).

---

## 3. Observed Runtime Test Warnings & Timeout Margin Review

- **React `act(...)` Warnings (`7` total in `evidence/vitest.log`):**
  - `packages/components/tests/components.test.tsx`: `PopoverContent` (`1`), `Presence` (`2`).
  - `packages/components/tests/phase6-signature.test.tsx`: `MorphingContainer` (`1`).
  - `tests/accessibility/a11y.test.tsx`: `ComboboxContent` (`1`), `Presence` (`2`).
  - (`packages/primitives/tests/primitives.test.tsx` remains clean with `0` `act(...)` warnings.)
- **Sample Project Timeout Margins:**
  - `tests/acceptance/sample-projects.test.ts` (`Project A`) executes 3 CLI subprocesses + `tsc --noEmit` + `esbuild` in `~3.99s` against Vitest's `5.0s` default per-test timeout (transiently failed at `5000ms` during an earlier contended run; passed cleanly in `156.81s` full suite in Phase 11.5).
  - `tests/packaging/package-ecosystem.test.ts:96` executes `release-checks.mjs` (`15` `npm pack --dry-run` invocations) against a `30,000ms` test timeout (passed cleanly standalone; vulnerable under concurrent `npm pack` CPU contention).
