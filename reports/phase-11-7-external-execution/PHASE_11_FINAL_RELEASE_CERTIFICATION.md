# Phase 11 Final Release Certification — Tessera UI

**Certification Date:** `2026-12-18` (UTC `2026-12-19`)  
**Phase Evaluated:** Phase 11.7 — Staging Infrastructure Enablement & External Verification Execution  
**Phase 12 Status:** Not started  
**Final Certification Decision:**

> ## **`C. NOT READY — REMEDIATION REQUIRED`**

---

## 1. Decision Rationale

Tessera UI's **local engineering baseline is strong and reproducible**: all `15` `@tessera-ui/*` packages build cleanly, `publint`, `check:versions`, `check:bundles` (`24/24`), `check:tarballs` (`15/15`), `release:dry-run`, `typecheck`, `typecheck:tests`, `lint`, `lint:code`, `format:check` (after formatting new evidence files), `bun audit` (`0` vulnerabilities across `570` packages), and **`36/36` Vitest files / `172/172` automated tests** pass.

However, Tessera UI **cannot be certified as production ready or conditionally ready** because:

1. **Three external staging gates remain `BLOCKED`:**
   - **`BLK-01` (Real Staging Browser Verification):** `.github/workflows/phase-11-browser-verification.yml` was not executed remotely (no `.git`, no `gh`, no `200 OK` staging URL).
   - **`BLK-02` (Lighthouse & Core Web Vitals):** `.github/workflows/phase-11-lighthouse.yml` was not executed remotely (`0/3` desktop, `0/3` mobile runs; `lighthouse` CLI absent locally).
   - **`BLK-03` (Cloud Run Staging & HTTP Security Headers):** Authorized Cloud Run dev origin returns `HTTP/2 302 -> /__cookie_check.html` (`BLOCKED_AUTH`), shared preview returns `HTTP/2 404` (`FAILED_NOT_FOUND`), legacy URL returns `HTTP/2 302`, and the repository has no server/proxy layer to emit `public/_headers` on Cloud Run.
2. **Real Chromium pre-staging smoke execution uncovered two genuine defects in `src/`:**
   - **`A11Y-01` (`FAILED`, P1 / Serious):** `@axe-core/playwright` flagged WCAG 2.1 AA `label-content-name-mismatch` on `button[aria-label="Search documentation"]` (`src/App.tsx:376`, all 6 routes) and `button[aria-label="Switch preview to dark mode"]` (Components), plus `scrollable-region-focusable` on the Guides `.overflow-x-auto.p-3.5` code container.
   - **`RESP-01` (`FAILED`, P2 / Moderate):** Theme Studio overflows horizontally on `390×844` mobile (`scrollWidth=454`, `innerWidth=390`, `+64px`) due to `div.ts-tabs-list.ts-tabs-list--pill`.

*(Phase 11.7 explicitly left `src/` and `packages/*/src/` unmodified per stop conditions, and did not substitute localhost runs for Cloud Run staging verification.)*

---

## 2. Gate Summary Table

| Gate | Scope | Status |
| :--- | :--- | :---: |
| Local Builds, Typecheck, Lint, Format & Package Integrity | All `15` `@tessera-ui/*` packages & root portal | **`VERIFIED`** |
| Local Automated Test Suite (Vitest) | `36` files (`73` suites), `172/172` tests (`1` transient `act()` warning) | **`VERIFIED`** |
| Local Dependency Audit (`bun audit`) | `570` packages checked, `0` vulnerabilities (`npm audit`: `ENOLOCK`) | **`VERIFIED`** |
| Local Pre-Staging Chromium Smoke (`dist/`, rev `1247`) | `6/8` pass (incl. `theme-studio.spec.ts` after 3 test fixes); `2/8` failed | **`FAILED`** (`A11Y-01`, `RESP-01`) |
| External CI Workflow Execution (`BLK-01`) | `phase-11-browser-verification.yml` | **`BLOCKED`** |
| Lighthouse Desktop & Mobile (`BLK-02`) | `phase-11-lighthouse.yml` (`0/3` desktop, `0/3` mobile) | **`BLOCKED`** |
| Cloud Run Staging & HTTP Security Headers (`BLK-03`) | Dev (`302`), Shared (`404`), Legacy (`302`), no serving layer | **`BLOCKED`** |
| Manual Assistive Technology / `forced-colors` QA | VoiceOver / NVDA / OS High Contrast | **`NOT VERIFIED`** |
| CI Security & Workflow Audit | New workflows pass; hardening notes documented | **`VERIFIED`** |

---

## 3. Exact Maintainer Remediation Sequence to Reach Certification

1. **Fix `A11Y-01` & `RESP-01` in `src/`** (minimal targeted edits), then re-run `accessibility.spec.ts` and `responsive.spec.ts` locally to confirm `0` serious/critical axe violations and `scrollWidth <= 390` on Theme Studio mobile.
2. **Optional quick cleanups:** Resolve the single transient `act()` warning in `tests/integration/docs-portal.test.tsx`; consider adding `--strict` to `verify-cloudrun-staging.mjs` in Phase 11 workflows, explicit `permissions: { contents: read }` in `ci.yml`, and SHA pinning for GitHub Actions.
3. **Provision Cloud Run serving & security-header layer (`BLK-03`):** Add `nginx:alpine` or Cloud CDN / External HTTPS Load Balancer header rules matching `public/_headers` (serving `dist/` with SPA fallback, `/health.json`, and immutable `/assets/*`), deploy to an authorized staging origin, and verify `node tooling/verify-cloudrun-staging.mjs --url=<origin> --strict` exits `0`.
4. **Execute external CI workflows (`BLK-01`, `BLK-02`):** From the GitHub repository, dispatch `.github/workflows/phase-11-browser-verification.yml` and `.github/workflows/phase-11-lighthouse.yml` (`runs=3`) against the authorized staging origin; confirm passing status and retain artifact links/run IDs.
5. **Complete manual AT QA & CI matrix (`RSK-03`):** Run VoiceOver/NVDA + `forced-colors` spot-checks and the `pnpm` / `tailwindcss@3` PostCSS CLI matrix in CI.
6. **Re-certify Phase 11** once `BLK-01`, `BLK-02`, `BLK-03`, `A11Y-01`, and `RESP-01` all hold passing evidence. Do **not** publish npm packages, create Git release tags, or begin Phase 12 until re-certification approves release.
