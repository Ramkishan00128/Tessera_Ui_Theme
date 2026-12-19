# Final Regression Results — Tessera UI (Phase 11.5)

**Execution Window:** `2026-12-18T08:53Z` – `2026-12-18T08:59Z` (all commands freshly executed in Phase 11.5; zero historical substitutions)  
**Overall Local Suite Verdict:** **`VERIFIED`** (`14/14` workspace/package/release gates exit `0`; `35/35` Vitest files / `169/169` tests pass)

---

## 1. Executed Command Ledger (`evidence/regression-summary.txt`)

| # | Command | Exit Code | Duration | Key Result & Log Artifact | Classification |
| :-: | :--- | :---: | :---: | :--- | :--- |
| 1 | `npm run typecheck` | `0` | `712 ms` | `34/34` Turborepo workspace tasks pass (`evidence/typecheck.log`) | **`VERIFIED`** |
| 2 | `npm run typecheck:tests` | `0` | `9,775 ms` | All `11` root `tests/` suites + `vitest-axe.d.ts` pass (`evidence/typecheck-tests.log`) | **`VERIFIED`** |
| 3 | `npm run lint` | `0` | `4,706 ms` | Root `tsc --noEmit` exits `0` (`evidence/lint-ts.log`) | **`VERIFIED`** |
| 4 | `npm run lint:code` | `0` | `33,332 ms` | ESLint `0` errors (`6` pre-existing Fast Refresh warnings; `evidence/lint-code.log`) | **`VERIFIED`** |
| 5 | `npm run format:check` | `0` | `12,478 ms` | `All matched files use Prettier code style!` (`evidence/format-check.log`) | **`VERIFIED`** |
| 6 | `npm run build:all` | `0` | `538 ms` | `20/20` Turborepo tasks including Next.js `16.5.1` (`evidence/build-all.log`) | **`VERIFIED`** |
| 7 | `npm run build` | `0` | `5,712 ms` | Root docs portal built cleanly (`682` modules; `docs-api-json` `541.65 kB` warning; `evidence/build-root.log`) | **`VERIFIED`** |
| 8 | `npx vitest run` | `0` | `158,052 ms` (`156.81s` Vitest) | **`35/35` test files passed, `169/169` tests passed, `0` failed, `0` skipped** (`evidence/vitest.log`, `evidence/vitest-results.json`) | **`VERIFIED`** |
| 9 | `npm run publint` | `0` | `632 ms` | `15/15` packages pass (`All good!`; `evidence/publint.log`) | **`VERIFIED`** |
| 10 | `npm run check:versions` | `0` | `468 ms` | `15/15` packages pass SemVer matrix (`evidence/check-versions.log`) | **`VERIFIED`** |
| 11 | `npm run check:bundles` | `0` | `480 ms` | `24/24` gzip budgets + optional peer isolation pass (`evidence/check-bundles.log`) | **`VERIFIED`** |
| 12 | `npm run check:tarballs` | `0` | `19,098 ms` | `15/15` `.tgz` tarballs pass leak & manifest checks (`evidence/check-tarballs.log`) | **`VERIFIED`** |
| 13 | `npm run release:dry-run` | `0` | `18,456 ms` | Changeset & release dry-run clean (`0` publishes; `evidence/release-dry-run.log`) | **`VERIFIED`** |
| 14 | `node tooling/phase11-benchmark.mjs` | `0` | `677 ms` | Boot JS `685,713 B` (`200,685 B` gz); 17-theme switch `p50=0.027 ms` (`evidence/benchmark.log`) | **`VERIFIED`** |

---

## 2. Test Suite Breakdown (`evidence/vitest-results.json`)

- **Total Suites:** `35` (`35` passed, `0` failed)
- **Total Tests:** `169` (`169` passed, `0` failed, `0` skipped)
- **Security Suite (`tests/security/phase11-security.test.tsx`):** `4/4` passed, verifying JSX AST sandbox, CLI/installer symlink confinement, theme CSS selector breakout rejection, `LocalStorageThemeAdapter` retrieval/parsing/sanitization/malformed JSON handling, and production CSP/header artifacts.
- **Accessibility Suites (`vitest-axe`):** `0` `axe-core` violations across `tests/accessibility/a11y.test.tsx`, `docs-portal.test.tsx`, `theme-studio.test.tsx`, and all `9` `packages/components/tests/*` files (`7` non-failing React `act(...)` stderr warnings remain outside `primitives.test.tsx`).
- **Tarball & Sample Project Suites:** `npm-tarballs.test.ts` (`7/7`), `phase11-tarball-frameworks.test.ts` (`4/4`), `sample-projects.test.ts` (`6/6`), `package-ecosystem.test.ts` (`6/6`), `docs-coverage.test.ts` (`3/3`), `theme-contract.test.ts` (`5/5`).
