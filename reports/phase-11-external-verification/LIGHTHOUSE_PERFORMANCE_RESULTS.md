# Lighthouse & Core Web Vitals Results — Tessera UI (Phase 11.6)

**Workstream:** `BLK-02` — Lighthouse & Core Web Vitals  
**Overall Classification:** **`NOT VERIFIED` (`BLOCKED` Locally; External CI Pipeline Delivered)**

---

## 1. Delivered Automation (`VERIFIED`)

1. **`tooling/run-lighthouse-audit.mjs`:**
   - Fails closed if `STAGING_URL` is missing (`exit 1`, zero silent localhost substitution unless `--url=http://localhost...` AND `LH_ALLOW_LOCALHOST=true` are explicitly passed).
   - Enforces `LH_RUNS >= 3` (`3` desktop + `3` mobile passes minimum) and writes raw per-run `.report.json` + `.report.html` plus `lighthouse-summary.json`.
   - Calculates exact medians across Performance, Accessibility, Best Practices, SEO, FCP, LCP, TBT, CLS, and Speed Index without dropping outliers.
   - Passes `STAGING_AUTH_TOKEN` / `CLOUDRUN_ID_TOKEN` via an ephemeral `0600` temp file (`--extra-headers=...`) deleted in `finally` so bearer tokens never appear on CLI flags or artifacts.
2. **`.github/workflows/phase-11-lighthouse.yml`:**
   - `workflow_dispatch` / `workflow_call` only; validates `https://` URL and integer run count (`3–10`) in Node via `env:`.
   - Installs pinned **`lighthouse@13.9.0`** into `/tmp/lh-runner` (verified on npm registry during Phase 11.6) and Chromium via `npx playwright install --with-deps chromium`.
   - Runs `verify-cloudrun-staging.mjs` preflight first so auth-gated (`302`) or `404` origins fail immediately rather than scoring a Cloud Run login/error page.
   - Uploads 14-day artifact bundle `phase-11-lighthouse-artifacts`.

---

## 2. Live Sandbox Probe Results (`evidence/lighthouse-*.log`)

| Probe | Command | Exit Code | Outcome |
| :--- | :--- | :---: | :--- |
| Binary check | `npx --no-install lighthouse --version` | `1` | `lighthouse` CLI absent locally (`npm` exited `1`) |
| Missing URL guard | `node tooling/run-lighthouse-audit.mjs` | `1` | `BLOCKED: Missing STAGING_URL for Lighthouse verification.` |
| Chromium/CLI run | `STAGING_URL=https://ais-dev-...run.app node tooling/run-lighthouse-audit.mjs` | `1` | `spawnSync lighthouse ENOENT` (`evidence/lighthouse-dev-url.log`) |

---

## 3. Core Web Vitals & Category Score Tables (`0/3` Executed)

### Desktop (`--preset=desktop`, 3 Runs)
| Run | Performance | Accessibility | Best Practices | SEO | FCP (ms) | LCP (ms) | TBT (ms) | CLS | Speed Index (ms) |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Run 1 | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` |
| Run 2 | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` |
| Run 3 | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` |
| **Median** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** |

### Mobile (`--form-factor=mobile`, 3 Runs)
| Run | Performance | Accessibility | Best Practices | SEO | FCP (ms) | LCP (ms) | TBT (ms) | CLS | Speed Index (ms) |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Run 1 | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` |
| Run 2 | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` |
| Run 3 | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` | `NOT VERIFIED` |
| **Median** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** |

---

## 4. Root-Cause Performance & Bundle Audit (`VERIFIED` in `dist/`)

From live `npm run build` (`evidence/build-root.log`) and `node tooling/phase11-benchmark.mjs` (`evidence/benchmark.log`):
1. **Initial Boot Budget:** `8` preloaded JS chunks (`685,713 B` raw / `200,685 B` gzip) + `index-C4b5L8Sp.css` (`198,485 B` raw / `29,406 B` gzip). React vendor (`react-vendor-CxKS31mM.js`, `119.7 KB` gz) and themes/tokens (`themes-tokens-DxmwOCek.js`, `40.6 KB` gz) account for ~80% of initial JS gzip.
2. **External Render-Blocking Risk:** `index.html:21-24` loads Google Fonts CSS (`DM Sans`, `Fraunces`, `JetBrains Mono`, `Outfit`, `Plus Jakarta Sans`) synchronously in `<head>` with `<link rel="stylesheet">`. Under Lighthouse simulated mobile 4G throttling, external font stylesheet latency can push FCP/LCP upward if font requests are not `preload`ed or self-hosted.
3. **Secondary Lazy Chunk Size (`HYG-04`):** `docs-api-json-BZ13XXOW.js` is `541.65 kB` raw (`43.55 kB` gzip) and triggers Vite's `> 500 kB` chunk warning when building `dist/`, though it loads lazily only when opening API Reference (`SearchDialog` or `/api-reference`).
4. **Action Plan Upon First Live CI Run:** Dispatch `.github/workflows/phase-11-lighthouse.yml` (`runs: 3`); inspect `lighthouse-summary.json` medians. If Mobile Performance `< 90` or LCP `> 2.5s`, prioritize non-blocking/self-hosted fonts and splitting `src/generated/api-reference.json` per package in a dedicated performance patch.
