# Local Regression Results — Tessera UI (Phase 11.8)

**Overall Local Engineering Status:** **`VERIFIED`**  
**Comparison vs. Phase 11.7 Baseline:** All core gates remain green; **`act()` warnings improved from `1` to `0`**; **real-browser local Playwright suite improved from `6/8` (2 product defects) to `8/8` (`0` failures)**.

---

## 1. Full Local Regression Matrix

Recorded in `evidence/local-regression-part1.json`, `evidence/vitest-results.json`, and `evidence/vitest-run.log`:

| Gate | Command | Phase 11.7 | Phase 11.8 | Duration | Notes |
| :--- | :--- | :---: | :---: | :---: | :--- |
| Typecheck (Workspace) | `npm run typecheck` | `0` | **`0`** | `14,863 ms` | Clean |
| Typecheck (Tests) | `npm run typecheck:tests` | `0` | **`0`** | `10,181 ms` | Includes updated `tests/e2e/phase11/*.ts` |
| Lint (Root) | `npm run lint` | `0` | **`0`** | `4,745 ms` | Clean |
| Lint (ESLint Code) | `npm run lint:code` | `0` | **`0`** | `33,716 ms` | `0` errors; `6` pre-existing Fast Refresh warnings |
| Format Check (Initial) | `npm run format:check` | `1` -> `0` | `1` -> **`0`** | `14,121 ms` | Initial exit `1` solely on `13` newly created Phase 11.8 evidence JSON files; formatted cleanly and re-verified |
| Build All Packages | `npm run build:all` | `0` | **`0`** | `565 ms` | All `15` `@tessera-ui/*` packages built (incl. updated `@tessera-ui/components` CSS) |
| Build Root Portal | `npm run build` | `0` | **`0`** | `5,985 ms` | `docs-api-json` `541.65 kB` raw / `43.55 kB` gz (`> 500 kB` Vite warning, `HYG-04`) |
| Automated Tests (Vitest) | `npx vitest run` | `0` (`1` `act()` warn) | **`0` (`0` `act()` warns)** | `172.21 s` | **`36/36` files, `172/172` tests passed, `0` failed, `0` skipped** |
| Export Validation | `npm run publint` | `0` | **`0`** | `3,128 ms` | Clean |
| Version Compatibility | `npm run check:versions` | `0` | **`0`** | `442 ms` | Clean |
| Bundle Budgets | `npm run check:bundles` | `0` | **`0`** | `480 ms` | `24/24` budgets pass |
| Tarball Verification | `npm run check:tarballs` | `0` | **`0`** | `18,175 ms` | `15/15` package tarballs pass |
| Release Dry Run | `npm run release:dry-run` | `0` | **`0`** | `21,319 ms` | `0` pending changesets; git diff skipped (no `.git`); `0` publishes |
| Security Audit (Bun) | `bun audit` | `0` | **`0`** | `195 ms` | `0` vulnerabilities across `570` checked packages |
| Security Audit (npm) | `npm audit --omit=dev --audit-level=high` | `1` (`ENOLOCK`) | `1` (`ENOLOCK`) | — | Workspace commits `bun.lock` & `pnpm-lock.yaml`, not `package-lock.json` |
| Playwright Chromium Smoke | `npx playwright test --config=playwright.config.ts` | `6/8` pass | **`8/8` pass** | `48.0 s` | `PW_EXIT=0`; local `dist/` preview only |

---

## 2. Known Non-Blocking Warnings Retained (Unchanged / Documented)

- Vite `docs-api-json` lazy chunk `> 500 kB` warning (`541.65 kB` raw / `43.55 kB` gz — `HYG-04`).
- Vite `__dirname` native config-loader deprecation warning (`vite.config.ts:39:40`).
- `6` pre-existing ESLint Fast Refresh warnings.
- `tsdown` TypeScript 7.0 `tsgo` deprecation notice.
- JSDOM `HTMLCanvasElement.getContext()` notice inside Vitest (no `@napi-rs/canvas` installed).
