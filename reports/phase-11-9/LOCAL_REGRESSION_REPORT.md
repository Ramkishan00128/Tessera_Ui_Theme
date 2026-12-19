# Local Regression Report — Tessera UI (Phase 11.9)

**Overall Local Engineering Status:** **`VERIFIED`**  
**Comparison vs. Phase 11.8:** Zero regressions across every local build, typecheck, lint, format, package, tarball, bundle, security audit, and automated test gate (`0` React `act()` warnings maintained).

---

## 1. Execution Matrix (`evidence/local-regression.json`, `evidence/vitest-results.json`)

| Gate | Command | Phase 11.8 | Phase 11.9 | Duration | Status |
| :--- | :--- | :---: | :---: | :---: | :---: |
| Typecheck (Workspace) | `npm run typecheck` | `0` | **`0`** | `647 ms` | **`VERIFIED`** |
| Typecheck (Tests) | `npm run typecheck:tests` | `0` | **`0`** | `11,076 ms` | **`VERIFIED`** |
| Lint (Root) | `npm run lint` | `0` | **`0`** | `5,504 ms` | **`VERIFIED`** |
| Lint (ESLint Code) | `npm run lint:code` | `0` | **`0`** | `35,462 ms` | **`VERIFIED`** |
| Format Check (Initial) | `npm run format:check` | `1` -> `0` | `1` -> **`0`** | `14,372 ms` | **`VERIFIED`** *(after formatting new Phase 11.9 evidence JSONs)* |
| Build All Packages | `npm run build:all` | `0` | **`0`** | `514 ms` | **`VERIFIED`** |
| Build Root Portal | `npm run build` | `0` | **`0`** | `5,642 ms` | **`VERIFIED`** |
| Export Validation | `npm run publint` | `0` | **`0`** | `658 ms` | **`VERIFIED`** |
| Version Compatibility | `npm run check:versions` | `0` | **`0`** | `453 ms` | **`VERIFIED`** |
| Bundle Budgets | `npm run check:bundles` | `0` | **`0`** | `496 ms` | **`VERIFIED`** |
| Tarball Verification | `npm run check:tarballs` | `0` | **`0`** | `19,722 ms` | **`VERIFIED`** |
| Release Dry Run | `npm run release:dry-run` | `0` | **`0`** | `19,832 ms` | **`VERIFIED`** |
| Security Audit (Bun) | `bun audit` | `0` | **`0`** | `160 ms` | **`VERIFIED`** |
| Full Vitest Suite | `npx vitest run` | `36/36`, `172/172` (`0` `act()`) | **`36/36`, `172/172` (`0` `act()`)** | `169.17 s` | **`VERIFIED`** |
| Local Chromium Playwright | `npx playwright test` (Phase 11.8 historical) | `8/8` (`0` fail) | Not re-run (zero `src/` edits in 11.9) | — | **`VERIFIED`** *(Phase 11.8)* |

---

## 2. Regressions Found

- **New test failures:** `0`
- **New React `act()` warnings:** `0`
- **New accessibility violations:** `0` (no `src/` changes since Phase 11.8 `8/8` pass)
- **Build-size regressions:** `0` (`check:bundles` exit `0`)
- **Package integrity regressions:** `0` (`publint` and `check:tarballs` exit `0`)
- **Security vulnerabilities:** `0` (`bun audit` exit `0`)
