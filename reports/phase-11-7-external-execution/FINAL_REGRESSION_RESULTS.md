# Final Regression Results — Tessera UI (Phase 11.7)

**Overall Local Engineering Status:** **`VERIFIED` (Core Suite Green; `1` Transient `act()` Warning & `npm audit` `ENOLOCK` Noted)**  
**External Staging Gates (`BLK-01`–`BLK-03`) & New Real-Browser Findings (`A11Y-01`, `RESP-01`):** **`BLOCKED` / `FAILED`** *(tracked separately in `FINAL_RELEASE_BLOCKERS.md`)*

---

## 1. Fresh Phase 11.7 Local Regression Matrix

Recorded in `evidence/regression-part1.json`, `evidence/regression-part2.json`, and `evidence/vitest-results.json`:

| Gate | Command | Exit Code | Duration | Notes |
| :--- | :--- | :---: | :---: | :--- |
| Typecheck (Workspace) | `npm run typecheck` | **`0`** | `41,389 ms` | Clean |
| Typecheck (Tests) | `npm run typecheck:tests` | **`0`** | `10,362 ms` | Includes root `tests/**` & `tests/e2e/phase11/*.ts` |
| Lint (Root Wrapper) | `npm run lint` | **`0`** | `5,055 ms` | Clean |
| Lint (ESLint Code) | `npm run lint:code` | **`0`** | `34,512 ms` | `0` errors; `6` pre-existing Fast Refresh warnings |
| Format Check (Initial) | `npm run format:check` | `1` | `16,469 ms` | Flagged `10` newly captured evidence JSON/HTML files |
| Format Check (Re-run) | `npm run format:check` | **`0`** | — | Passed after formatting new evidence JSON & adding copied Playwright HTML `report/` to `.prettierignore` (`All matched files use Prettier code style!`) |
| Build All Packages | `npm run build:all` | **`0`** | `14,477 ms` | All `15` `@tessera-ui/*` packages built |
| Build Root Portal | `npm run build` | **`0`** | `5,975 ms` | `docs-api-json` `541.65 kB` raw / `43.55 kB` gz (`> 500 kB` Vite warning, `HYG-04`) |
| Export Validation | `npm run publint` | **`0`** | `24,329 ms` | All package exports valid |
| Version Compatibility | `npm run check:versions` | **`0`** | `462 ms` | Clean |
| Bundle Budgets | `npm run check:bundles` | **`0`** | `488 ms` | `24/24` budgets pass |
| Benchmark Suite | `node tooling/phase11-benchmark.mjs` | **`0`** | `777 ms` | Registry parse `5.61 ms`; API parse `7.14 ms`; search `p50=0.190 ms / p95=0.421 ms / max=7.848 ms`; 17-theme switch `p50=0.027 ms / p95=0.040 ms`; 500-row DataTable SSR `24.03 ms`; 200 Button SSR `58.61 ms` |
| Automated Tests (Vitest) | `npx vitest run --reporter=default --reporter=json --outputFile=reports/phase-11-7-external-execution/evidence/vitest-results.json` | **`0`** | `164,364 ms` | **`36/36` files (`73/73` suite nodes), `172/172` tests passed, `0` failed, `0` pending/skipped**; `1` transient `act()` warning on `App` inside `tests/integration/docs-portal.test.tsx` (original `7` remained `0`) |
| Tarball Verification | `npm run check:tarballs` | **`0`** | `18,985 ms` | `15/15` package tarballs passed |
| Release Dry Run | `npm run release:dry-run` | **`0`** | `18,527 ms` | `0` pending changesets; git diff check skipped (no `.git`); `0` publishes |
| Security Audit (Bun) | `bun audit` | **`0`** | `143 ms` | `0` vulnerabilities found across `570` checked packages |
| Security Audit (npm) | `npm audit --omit=dev --audit-level=high` | `1` | — | `ENOLOCK` — repo commits `bun.lock` & `pnpm-lock.yaml`, not `package-lock.json` |

---

## 2. Browser, Lighthouse & Staging Negative/Smoke Probes

| Probe | Target / Environment | Exit Code | Outcome |
| :--- | :--- | :---: | :--- |
| Cloud Run Dev Probe | `https://ais-dev-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app` | `1` | `BLOCKED_AUTH` — `HTTP/2 302 -> /__cookie_check.html` (`evidence/cloudrun-dev-probe.json`) |
| Cloud Run Shared Probe | `https://ais-pre-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app` | `1` | `FAILED_NOT_FOUND` — `HTTP/2 404`, `0 B` (`evidence/cloudrun-shared-probe.json`) |
| Lighthouse Binary Check | `npx --no-install lighthouse --version` | `1` | Missing locally (`lighthouse@13.9.1` on npm; CI workflow pins `13.9.0`) |
| Lighthouse Guard Probes | `STAGING_URL=""` / dev URL | `1` / `1` | Fail-closed (`BLOCKED: Missing STAGING_URL` / `spawnSync lighthouse ENOENT`) |
| Playwright Local Smoke | `dist/` preview (`http://127.0.0.1:4173`), Chromium rev `1247` (`155.0.8059.12`) | `1` initial / `0` theme-studio re-run | `6/8` pass (incl. `theme-studio.spec.ts` after 3 test fixes); **`2/8` caught real `src/` defects (`A11Y-01`, `RESP-01`)** |

---

## 3. Verification Boundary Summary

- Local engineering builds, package integrity, bundle budgets, tarball inspection, dry-run release check, and all `172` Vitest tests are green.
- **Passing local builds and Vitest suites do not substitute for authorized Cloud Run staging verification, Lighthouse Core Web Vitals runs, or fixing `A11Y-01` and `RESP-01`.**
