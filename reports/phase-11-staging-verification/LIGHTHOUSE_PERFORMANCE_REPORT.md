# Lighthouse and Performance Telemetry Report — Tessera UI (Phase 11.5)

**Overall Classification:** **`NOT VERIFIED`** *(Lighthouse CLI and Chromium browser engine are absent from the execution environment; 3-run Core Web Vitals telemetry could not execute)*

---

## 1. Lighthouse Execution Probe (New Phase 11.5 Check)

Captured in `reports/phase-11-staging-verification/evidence/environment-and-cloudrun-probe.log`:

```text
command -v lighthouse -> MISSING
npx --no-install lighthouse --version
npm error npx canceled due to missing packages and no YES option: ["lighthouse@13.9.0"]
EXIT=1
```

Because both `lighthouse` and `chromium`/`google-chrome` are missing, **0 of 3** required Lighthouse measurements could execute.

### Core Web Vitals & Lighthouse Metrics Table

| Metric / Score | Run 1 | Run 2 | Run 3 | Median | Classification |
| :--- | :---: | :---: | :---: | :---: | :--- |
| Performance Score | — | — | — | — | **`NOT VERIFIED`** |
| Accessibility Score | — | — | — | — | **`NOT VERIFIED`** |
| Best Practices Score | — | — | — | — | **`NOT VERIFIED`** |
| SEO Score | — | — | — | — | **`NOT VERIFIED`** |
| First Contentful Paint (FCP) | — | — | — | — | **`NOT VERIFIED`** |
| Largest Contentful Paint (LCP) | — | — | — | — | **`NOT VERIFIED`** |
| Total Blocking Time (TBT) | — | — | — | — | **`NOT VERIFIED`** |
| Cumulative Layout Shift (CLS) | — | — | — | — | **`NOT VERIFIED`** |
| Speed Index | — | — | — | — | **`NOT VERIFIED`** |

---

## 2. Re-Executed Static Bundle & Node Benchmark Telemetry (Phase 11.5 Fresh Run)

While browser paint/layout metrics are **`NOT VERIFIED`**, static production build inspection and Node execution (`node tooling/phase11-benchmark.mjs` -> `evidence/benchmark.log`, `exit=0`, `677ms`; `npm run build` -> `evidence/build-root.log`) confirm the current artifact characteristics:

### Verified Static Asset Findings (`VERIFIED`)
- **Initial Boot JS (`8` preloaded chunks in `dist/index.html`):** `685,713 B` raw (`200,685 B` gzip); root entry `index-Ddtg1MRF.js` is `77,499 B` raw (`21,391 B` gzip); `react-vendor-CxKS31mM.js` is `398,972 B` raw (`119,712 B` gzip); `themes-tokens-DxmwOCek.js` is `147,492 B` raw (`40,647 B` gzip).
- **Initial CSS (`index-C4b5L8Sp.css`):** `198,485 B` raw (`29,406 B` gzip).
- **Lazy Route / Vendor Isolation (`31` total JS chunks, `2,391,231 B` raw / `480,419 B` gzip):** `docs-api-json`, `docs-registry-json`, `PlaygroundEngine`, `ThemeStudio`, and `motion-vendor` are code-split out of initial boot.
- **Node Execution Latencies (`evidence/benchmark.log`):**
  - Registry JSON parse (`113` entries): `5.27 ms`
  - API Reference JSON parse (`15` packages): `7.45 ms`
  - Global search filter (`200` runs): `p50 = 0.186 ms`, `p95 = 0.393 ms`, `max = 7.306 ms`
  - Theme switch var resolution (`17` themes, `200` runs): `p50 = 0.027 ms`, `p95 = 0.047 ms`
  - `500`-row `DataTable` SSR: `23.73 ms` (`11,383 B` HTML); `200` `Button` SSR: `39.77 ms`

### Static Risks Flagged for Lighthouse Investigation
1. **Oversized Lazy Chunk (`docs-api-json` `541.65 kB` raw / `43.55 kB` gzip):** Triggers Vite's `> 500 kB` chunk warning during `npm run build` and `apps/docs` build. Deferred from initial boot, but will affect network/parse time when opening the API Reference tab.
2. **Standalone `apps/docs` Bundle Splitting:** `apps/docs/vite.config.ts` lacks `manualChunks`, emitting a single `423.11 kB` raw (`126.60 kB` gzip) entry chunk alongside `apiReferenceData` (`541.65 kB` raw).
3. **Render-Blocking Google Fonts Stylesheet:** `index.html` and `apps/docs/index.html` include a synchronous `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?...">`; FCP/LCP font-swap behavior must be measured by Lighthouse in Chromium.
4. **Main-Thread Tasks, Layout Shifts & Hydration:** Unmeasured without Chromium (`NOT VERIFIED`).

---

## 3. Required Operator Action

Run 3 consistent Lighthouse passes (`desktop` and `mobile`) against the deployed staging URL once Chromium + Lighthouse CLI are available, saving JSON/HTML artifacts into `evidence/` and verifying median LCP, TBT, CLS, and main-thread long tasks.
