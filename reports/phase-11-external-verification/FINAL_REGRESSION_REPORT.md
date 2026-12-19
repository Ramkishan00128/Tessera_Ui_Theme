# Final Regression & Security Audit Report — Tessera UI (Phase 11.6)

**Execution Date:** `2026-12-18` (all checks run freshly after final Phase 11.6 edits)  
**Local Suite Verdict:** **`VERIFIED`** (`14/14` local workspace/build/lint/format/package/release gates exit `0`; `36/36` Vitest test files / `172/172` tests pass with **`0` `act()` warnings**; `bun audit` exits `0` across `570` packages)

---

## 1. Local Quality, Build & Release Regression Matrix (`evidence/regression-part*.json`)

| # | Command | Exit Code | Duration | Verified Outcome & Artifact |
| :-: | :--- | :---: | :---: | :--- |
| 1 | `npm run typecheck` | `0` | `43.30 s` | `34/34` Turborepo workspace typecheck tasks pass (`evidence/typecheck.log`) |
| 2 | `npm run typecheck:tests` | `0` | `9.73 s` | All root `tests/**` suites including `tests/e2e/phase11/*.ts` and `blocks-and-form-context.test.tsx` pass (`evidence/typecheck-tests.log`) |
| 3 | `npm run lint` | `0` | `4.86 s` | Root `tsc --noEmit` exits `0` (`evidence/lint.log`) |
| 4 | `npm run lint:code` | `0` | `35.30 s` | ESLint passes (`0` errors; `6` pre-existing Fast Refresh warnings; `evidence/lint-code.log`) |
| 5 | `npm run format:check` | `0` | `13.04 s` | `All matched files use Prettier code style!` (`evidence/format-check.log`) |
| 6 | `npm run build:all` | `0` | `16.20 s` | `20/20` Turborepo package & example builds including Next.js `16.5.1` (`evidence/build-all.log`) |
| 7 | `npm run build` | `0` | `5.54 s` | Root docs portal built cleanly (`682` modules, `1.31 s` Vite bundle; `evidence/build-root.log`) |
| 8 | `npx vitest run` | `0` | `172.93 s` | **`36/36` test files / `172/172` tests passed, `0` failed, `0` skipped, `0` `act()` warnings** (`evidence/vitest.log`, `evidence/vitest-results.json`) |
| 9 | `npm run publint` | `0` | `25.36 s` | `15/15` `@tessera-ui/*` packages pass (`All good!`; `evidence/publint.log`) |
| 10 | `npm run check:versions` | `0` | `0.44 s` | `15/15` packages pass SemVer alignment (`evidence/check-versions.log`) |
| 11 | `npm run check:bundles` | `0` | `0.49 s` | `24/24` bundle gzip budgets + tree-shaking/optional peer isolation pass (`evidence/check-bundles.log`) |
| 12 | `npm run check:tarballs` | `0` | `19.81 s` | `15/15` `.tgz` package tarballs pass leak & manifest checks (`evidence/check-tarballs.log`) |
| 13 | `npm run release:dry-run` | `0` | `18.61 s` | Release dry-run clean; zero npm publishes or tags created (`evidence/release-dry-run.log`) |
| 14 | `node tooling/phase11-benchmark.mjs` | `0` | `0.71 s` | Boot JS `685,713 B` (`200,685 B` gz), `17`-theme switch `p50=0.027 ms`, search `p50=0.196 ms` (`evidence/benchmark.log`) |

---

## 2. Security Audit & External Blocking Probes

| Check / Probe | Exit Code | Outcome | Evidence |
| :--- | :---: | :--- | :--- |
| `bun audit` | `0` | **0 vulnerabilities found (`570` packages checked in `166 ms`)** | `evidence/bun-audit.log` |
| `npm audit --omit=dev --audit-level=high` | `1` | `ENOLOCK` — repo uses `bun.lock` / `pnpm-lock.yaml` rather than `package-lock.json` | `evidence/npm-audit.log` |
| `node tooling/verify-cloudrun-staging.mjs` (Dev URL) | `1` | **`BLOCKED_AUTH`** (`HTTP/2 302 -> /__cookie_check.html`) | `evidence/cloudrun-dev-probe.json` |
| `node tooling/verify-cloudrun-staging.mjs` (Shared URL) | `1` | **`FAILED_NOT_FOUND`** (`HTTP/2 404`) | `evidence/cloudrun-shared-probe.json` |
| `npx playwright test --config=playwright.config.ts` | `1` | **`BLOCKED`** (`chrome-headless-shell` executable missing; no fallback) | `evidence/playwright-no-url.log`, `evidence/playwright-dev-url.log` |
| `node tooling/run-lighthouse-audit.mjs` | `1` | **`BLOCKED`** (`Missing STAGING_URL` / `spawnSync lighthouse ENOENT`) | `evidence/lighthouse-no-url.log`, `evidence/lighthouse-dev-url.log` |
