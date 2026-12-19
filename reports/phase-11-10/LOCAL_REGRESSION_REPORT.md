# Local Regression Report — Tessera UI (Phase 11.10)

**Overall Local Engineering Status:** **`VERIFIED`**  
**Comparison vs. Phase 11.9:** Zero regressions; zero `src/` or `packages/*/src/` changes made in Phase 11.10 (`Dockerfile`, `nginx.conf`, and `.dockerignore` added only).

---

## 1. Execution Matrix (`evidence/local-regression.json`, `evidence/vitest-results.json`)

| Gate | Command | Phase 11.9 | Phase 11.10 | Duration | Status |
| :--- | :--- | :---: | :---: | :---: | :---: |
| Typecheck (Workspace) | `npm run typecheck` | `0` | **`0`** | `999 ms` | **`VERIFIED`** |
| Typecheck (Tests) | `npm run typecheck:tests` | `0` | **`0`** | `12,283 ms` | **`VERIFIED`** |
| Lint (Root) | `npm run lint` | `0` | **`0`** | `5,218 ms` | **`VERIFIED`** |
| Lint (ESLint Code) | `npm run lint:code` | `0` | **`0`** | `37,383 ms` | **`VERIFIED`** |
| Format Check | `npm run format:check` | `0` | **`0`** *(verified after formatting new Phase 11.10 reports/evidence)* | — | **`VERIFIED`** |
| Build All Packages | `npm run build:all` | `0` | **`0`** | `699 ms` | **`VERIFIED`** |
| Build Root Portal | `npm run build` | `0` | **`0`** | `6,574 ms` | **`VERIFIED`** |
| Export Validation | `npm run publint` | `0` | **`0`** | `650 ms` | **`VERIFIED`** |
| Version Compatibility | `npm run check:versions` | `0` | **`0`** | `512 ms` | **`VERIFIED`** |
| Bundle Budgets | `npm run check:bundles` | `0` | **`0`** | `608 ms` | **`VERIFIED`** |
| Tarball Verification | `npm run check:tarballs` | `0` | **`0`** | `21,495 ms` | **`VERIFIED`** |
| Release Dry Run | `npm run release:dry-run` | `0` | **`0`** | `21,180 ms` | **`VERIFIED`** |
| Security Audit (Bun) | `bun audit` | `0` | **`0`** | `171 ms` | **`VERIFIED`** |
| Full Vitest Suite | `npx vitest run` | `36/36`, `172/172` (`0` `act()`) | **`36/36`, `172/172` (`0` `act()`)** | `170.40 s` | **`VERIFIED`** |
| Frozen Lockfile Check | `bun install --frozen-lockfile --dry-run` | — | **`0`** | `15 ms` | **`VERIFIED`** |

- **`A11Y-01` & `RESP-01`:** Unchanged and remain fixed (zero app source edits since Phase 11.8 `8/8` Chromium pass).
- **Package boundaries / vulnerabilities:** Zero regressions; `bun audit` reports `0` vulnerabilities.
