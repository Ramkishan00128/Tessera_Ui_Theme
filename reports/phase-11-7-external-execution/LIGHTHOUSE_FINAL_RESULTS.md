# Lighthouse Final Results — Tessera UI (Phase 11.7)

**External Staging Gate (`BLK-02`):** **`NOT VERIFIED` (`BLOCKED`)**  
**Workflow:** `.github/workflows/phase-11-lighthouse.yml` (reused without duplication; **not executed**)  
**Runner Script:** `tooling/run-lighthouse-audit.mjs`

---

## 1. Execution Status & Blocking Evidence

| Check | Command | Exit Code | Result | Evidence |
| :--- | :--- | :---: | :--- | :--- |
| GitHub Actions Workflow Run | `.github/workflows/phase-11-lighthouse.yml` | N/A | **`BLOCKED`** — No `.git` repo, no `gh` CLI, no `200 OK` staging URL | `STAGING_READINESS_REPORT.md` |
| Local `lighthouse` Binary | `npx --no-install lighthouse --version` | `1` | **Missing** (`lighthouse@13.9.1` available on npm registry; workflow pins `13.9.0`) | `evidence/lighthouse-version.log` |
| Missing-URL Fail-Closed Guard | `STAGING_URL="" node tooling/run-lighthouse-audit.mjs` | `1` | Exits `1` cleanly (`BLOCKED: Missing STAGING_URL for Lighthouse verification.`) | `evidence/lighthouse-no-url.log` |
| Dev Cloud Run URL Guard | `STAGING_URL=https://ais-dev-... node tooling/run-lighthouse-audit.mjs` | `1` | `spawnSync lighthouse ENOENT` (and Cloud Run preflight returns `302`) | `evidence/lighthouse-dev-url.log` |

*Note: Although Chromium rev `1247` (`Google Chrome for Testing 155.0.8059.12`) exists locally, `lighthouse` CLI is not installed locally and no authorized `200 OK` Cloud Run staging URL is available.*

---

## 2. Desktop & Mobile Measurements (`0/3` Executed — No Fabricated Values)

### Desktop (`--preset=desktop`)
| Run | Performance | Accessibility | Best Practices | SEO | FCP (ms) | LCP (ms) | TBT (ms) | CLS | Speed Index (ms) |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Run 1 | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` |
| Run 2 | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` |
| Run 3 | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` |
| **Median** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** |

### Mobile (`--form-factor=mobile`)
| Run | Performance | Accessibility | Best Practices | SEO | FCP (ms) | LCP (ms) | TBT (ms) | CLS | Speed Index (ms) |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Run 1 | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` |
| Run 2 | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` |
| Run 3 | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` |
| **Median** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** |

- **Lighthouse Version:** Not executed (`13.9.0` pinned in CI workflow; `13.9.1` observed as npm latest).
- **Browser Version (External CI):** Not executed.
- **Raw JSON / HTML Reports:** None (awaiting external CI execution).

---

## 3. Fresh Local Build & Performance Investigation (`VERIFIED` in `dist/`)

From fresh Phase 11.7 `npm run build` (`evidence/build-root.log`) and `node tooling/phase11-benchmark.mjs` (`evidence/benchmark.log`):
- **Initial Boot JS (`8` preloaded chunks):** `685,713 B` raw (`200,685 B` gzip) — dominated by `react-vendor` (`398.97 kB` raw / `120.99 kB` gz) and `themes-tokens` (`147.49 kB` raw / `41.05 kB` gz).
- **Initial CSS (`1` stylesheet):** `198,485 B` raw (`29,406 B` gz).
- **Primary Entry Chunk (`index-Ddtg1MRF.js`):** `77,499 B` raw (`21,391 B` gz).
- **Lazy Chunks:** `PlaygroundEngine` (`225.39 kB` raw / `52.61 kB` gz), `ThemeStudio` (`122.34 kB` raw / `21.65 kB` gz), `motion-vendor` (`129.07 kB` raw / `42.59 kB` gz), `docs-registry-json` (`371.36 kB` raw / `32.68 kB` gz), and **`docs-api-json` (`541.65 kB` raw / `43.55 kB` gz — Vite `> 500 kB` chunk warning, `HYG-04`)**.
- **Runtime JS Benchmarks:** Registry parse (`113` items) `5.61 ms`; API JSON parse (`15` pkgs) `7.14 ms`; search `p50=0.190 ms / p95=0.421 ms / max=7.848 ms`; `17`-theme switch `p50=0.027 ms / p95=0.040 ms`; 500-row `DataTable` SSR `24.03 ms` (`11,383 B`); 200 `Button` SSR `58.61 ms`.
- **Render-Blocking Font Note:** `index.html:21-24` loads Google Fonts synchronously in `<head>`, which may elevate simulated mobile FCP/LCP during the first real Lighthouse run.
- **Bundle Budgets:** Unchanged (`24/24` pass in `evidence/check-bundles.log`).
