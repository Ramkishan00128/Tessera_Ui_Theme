# Phase 11.5 P2 & P3 Remediation Status — Tessera UI (Phase 11.6)

This register reconciles every non-blocking `P2` risk (`RSK-01`–`RSK-03`) and `P3` hygiene item (`HYG-01`–`HYG-05`) identified in Phase 11.5 while preserving all Phase 0–10 runtime source files (`packages/*/src/**` and `src/**`) unmodified.

---

## 1. Moderate Items (`P2`)

| ID | Description | Action Taken in Phase 11.6 | Current Status | Remaining Follow-Up |
| :--- | :--- | :--- | :--- | :--- |
| **RSK-01** | `Analytics Bento Block`, `Auth Card Block`, `FormContext` lack `axe()` tests; live browser accessibility checks blocked | Created `tests/accessibility/blocks-and-form-context.test.tsx` (`3/3` tests passing, `0` `vitest-axe` violations, `0` DOM warnings) + `tests/e2e/phase11/accessibility.spec.ts` (`@axe-core/playwright`) | **`PARTIALLY REMEDIATED`** *(Unit/JSDOM closed; browser/AT queued)* | Run `.github/workflows/phase-11-browser-verification.yml` + manual screen-reader / `forced-colors` QA |
| **RSK-02** | `getThemeInitScript()` strict-CSP integration & Pages Router `suppressHydrationWarning` undocumented | Authored concrete `sha256`, Next.js `nonce`, and Vite external-script patterns + exact proposals for `src/docs/guidesData.ts:165,218` and `packages/themes/README.md` in `CSP_INTEGRATION_REVIEW.md` | **`ASSESSED / PROPOSAL READY`** *(Source untouched per Phase 11.6 scope)* | Maintainer sign-off to apply proposed doc updates in `guidesData.ts` & `packages/themes/README.md` |
| **RSK-03** | `pnpm` binary missing; live Tailwind CSS v3 PostCSS CLI unexecuted | Verified container binaries (`pnpm: MISSING`, `corepack: /usr/local/bin/corepack`, `yarn: 1.22.22`, `bun: 1.4.5`); offline `corepack` & external registry `tailwindcss@3` CLI matrix scoped cleanly to CI | **`NOT VERIFIED`** *(Blocked by missing `pnpm` & isolated v3 container fixture)* | Execute `pnpm` & `tailwindcss@3` PostCSS CLI matrix in CI |

---

## 2. Minor Hygiene & Drift Items (`P3`)

| ID | Description | Action Taken in Phase 11.6 | Current Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **HYG-01** | `BUNDLE_SIZE_REPORT.md` minor byte drift (`interactions` chunk +15 B; 10 tarballs +/- 2–86 B) | Verified exact live outputs via `check:bundles` & `check:tarballs` (`evidence/check-bundles.log`, `evidence/check-tarballs.log`); drift remains unchanged (`BUNDLE_SIZE_ANALYSIS.md` matches 100%) | **`DOCUMENTED / OPEN`** | Sync `BUNDLE_SIZE_REPORT.md` tables from `tooling/release-checks.mjs` |
| **HYG-02** | 4 pre-existing strictness errors inside untouched `packages/components/tests/` (`basic.test.tsx`, `phase6-data.test.tsx`) & `packages/motion/tests/motion.test.tsx` excluded from `tsconfig.tests.json` | Audited untouched `packages/*/tests/**`; left source/pre-existing tests unmodified; confirmed all root `tests/**` (`12` suites including new `blocks-and-form-context.test.tsx` + `tests/e2e/phase11/*.ts`) pass `npm run typecheck:tests` (`0` errors) | **`DOCUMENTED / PROPOSAL READY`** | Fix 4 lines (`CardTitle as="h2"`, closure callback typing) & include `packages/*/tests/**` in `tsconfig.tests.json` |
| **HYG-03** | `7` React `act(...)` stderr warnings & `sample-projects.test.ts` `5000ms` timeout margin | Added microtask/dynamic-import `act()` flushing in `a11y.test.tsx`, `components.test.tsx`, `phase6-signature.test.tsx`, and explicit `15_000ms` timeout on all `6` tests in `tests/acceptance/sample-projects.test.ts` | **`VERIFIED / REMEDIATED`** | Full `vitest run` (`172/172` tests) emitted **`0` `act()` warnings** (`evidence/vitest.log`); `Project A–F` completed cleanly (`2.5s–4.3s` within `15s` budget) |
| **HYG-04** | Root build `docs-api-json` (`541.65 kB` raw / `43.55 kB` gz) triggers Vite `> 500 kB` chunk warning; `apps/docs/vite.config.ts` lacks `manualChunks` | Confirmed exact chunk size in live `evidence/build-root.log`; confirmed it is lazy-loaded (not in initial 8 boot chunks) | **`ASSESSED / OPEN`** | Split `api-reference.json` per package & mirror `manualChunks` in `apps/docs/vite.config.ts` |
| **HYG-05** | `packages/themes/src/schema.ts:159` permits `fonts.bunny.net` / `use.typekit.net` while `vite.config.ts` CSP restricts to `fonts.googleapis.com` | Verified `schema.ts:159` vs `vite.config.ts:22` | **`DOCUMENTED / OPEN`** | Document CSP `style-src`/`font-src` host extension when custom fonts use Bunny Fonts or Typekit |
