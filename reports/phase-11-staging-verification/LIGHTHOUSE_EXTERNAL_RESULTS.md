# Lighthouse External Results — Tessera UI (Phase 11.6 Follow-Up)

**Related Phase 11.5 Report:** `reports/phase-11-staging-verification/LIGHTHOUSE_PERFORMANCE_REPORT.md`  
**Related Phase 11.6 Report:** `reports/phase-11-external-verification/LIGHTHOUSE_PERFORMANCE_RESULTS.md`  
**Overall Execution Classification:** **`NOT VERIFIED` (`BLOCKED` in Local Sandbox; CI Automation Delivered)**  

---

## 1. Summary

Phase 11.6 delivered the reproducible external Lighthouse automation pipeline (`.github/workflows/phase-11-lighthouse.yml` and `tooling/run-lighthouse-audit.mjs`, targeting `lighthouse@13.9.0` with Chromium via Playwright and `>= 3` runs per desktop/mobile preset). However, live execution in this sandbox remains **`BLOCKED`** (`ENOENT` on `lighthouse`, no local Chromium binary, and no live public `200 OK` Cloud Run staging endpoint), so **0 of 3** desktop runs and **0 of 3** mobile runs have executed to date.

---

## 2. Live Sandbox Probe Results (`2026-12-18T09:28Z`)

- `npx --no-install lighthouse --version` -> **`FAILED`** (not installed locally; `lighthouse@13.9.0` verified on npm registry).
- `node tooling/run-lighthouse-audit.mjs` (no `STAGING_URL`) -> Exits `1` (`BLOCKED: Missing STAGING_URL for Lighthouse verification.`) with zero silent fallback (`evidence/lighthouse-no-url.log`).
- `STAGING_URL=https://ais-dev-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app node tooling/run-lighthouse-audit.mjs` -> Exits `1` (`spawnSync lighthouse ENOENT`, `evidence/lighthouse-dev-url.log`).

---

## 3. Measured Core Web Vitals & Scores (Awaiting External CI Run)

| Preset | Runs | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS | Speed Index | Status |
| :--- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :--- |
| Desktop (`--preset=desktop`) | 0 / 3 | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | **`BLOCKED`** |
| Mobile (`--form-factor=mobile`) | 0 / 3 | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | **`BLOCKED`** |

---

## 4. Local Pre-CI Performance Baseline (`VERIFIED`)

Re-verified freshly on `2026-12-18` via `npm run build` and `node tooling/phase11-benchmark.mjs` (`reports/phase-11-external-verification/evidence/benchmark.log`):
- **Initial Boot JS (`8` preloaded chunks):** `685,713 B` raw (`200,685 B` gzip).
- **Initial CSS (`1` stylesheet):** `198,485 B` raw (`29,406 B` gzip).
- **Primary Entry Chunk (`index-Ddtg1MRF.js`):** `77,499 B` raw (`21,391 B` gzip).
- **Root Lazy Chunk Warning (`HYG-04`):** `docs-api-json-BZ13XXOW.js` is `541.65 kB` raw (`43.55 kB` gzip) on lazy navigation only.

See `reports/phase-11-external-verification/LIGHTHOUSE_PERFORMANCE_RESULTS.md` for full CI dispatch instructions and optimization recommendations.
