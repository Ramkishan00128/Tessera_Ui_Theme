# Performance Audit Report — Tessera UI

**Measurement Command:** `node tooling/phase11-benchmark.mjs` (Node.js `v22.24.0`, Vite `v8.4.3`, Rolldown/tsdown `v0.23.10`, `zlib.gzipSync` level 9).

---

## 1. Root Documentation Portal Code-Splitting Optimization

### Architectural Cause Identified in Audit
Prior to Phase 11, `src/App.tsx` statically imported every secondary view (`ComponentsDocsView`, `PlaygroundEngine`, `ApiReferenceView`, `RegistryExplorerView`, `ThemeStudio`, `MotionPlayground`, `MotionCatalog`, `GuidesView`, `SearchDialog`), statically imported `framerAdapter` (`@tessera-ui/motion/framer` -> `motion/react`), and pulled `src/docs/data.ts` which synchronously bundled both `api-reference.json` (`865 KB` raw) and `registry-docs.json` (`492 KB` raw).

### Remediation Applied
1. Created lightweight `src/docs/coverage.ts` importing only `docs-coverage.json` (`2.7 KB`).
2. Split `registry-docs.json` into `src/docs/registryData.ts` and `api-reference.json` into `src/docs/apiReferenceData.ts`.
3. Converted all 8 secondary routes and `SearchDialog` in `src/App.tsx` to `React.lazy()` + `<Suspense>`.
4. Dynamically imported `@tessera-ui/motion/framer` inside `useEffect` so `motion/react` does not block initial route hydration.
5. Configured `build.rollupOptions.output.manualChunks` in `vite.config.ts` (`react-vendor`, `motion-vendor`, `icons`, `themes-tokens`, `docs-registry-json`, `docs-api-json`).

### Before vs After Boot Payload Comparison (**Verified**)

| Metric | Phase 10 Baseline | Phase 11 Optimized | Delta |
| :--- | ---: | ---: | ---: |
| **Root Entry JS Chunk (`index-*.js`)** | ~3,100,000 B (single bundle) | **77,499 B** raw (`21,391 B` gzip) | **-97.5%** entry chunk |
| **All Initial Preloaded Boot JS (`8` chunks)** | ~3,100,000 B raw | **685,713 B** raw (`200,685 B` gzip) | **-77.9%** initial JS |
| **Initial CSS (`index-*.css`)** | ~198,000 B raw | **198,485 B** raw (`29,406 B` gzip) | Stable |
| **Total Split Chunks (Initial + Lazy)** | 1 monolithic JS + CSS | **31 chunks** (`2,391,231 B` raw / `480,419 B` gzip JS total) | On-demand route loading |

---

## 2. Reproducible Runtime Benchmarks (**Verified**)

Executed directly via `node tooling/phase11-benchmark.mjs` against built `packages/*/dist/` and `src/generated/*.json`:

| Benchmark Workload | Measured Latency | Classification |
| :--- | :--- | :--- |
| Registry JSON Parse (`113` entries, `492 KB`) | **7.97 ms** | **Verified** |
| API Reference JSON Parse (`15` packages, `1,083` symbols, `865 KB`) | **11.56 ms** | **Verified** |
| Global Search Filter Query (`200` iterations across `113` items + `1,083` symbols) | **p50 = 0.206 ms**, **p95 = 0.443 ms**, max = `5.42 ms` | **Verified** |
| Theme Token Resolution + Inline Var Build (`17` themes, `200` switches, light/dark) | **p50 = 0.029 ms**, **p95 = 0.076 ms** | **Verified** |
| `500`-Row `DataTable` SSR Render (`pageSize=50`) | **30.87 ms** (`11,383 B` HTML output) | **Verified** |
| `200` `Button` Components SSR Render | **52.92 ms** (`~0.26 ms` / component) | **Verified** |

---

## 3. Environment Constraints & Unverified Metrics

- **Real Browser CWV / Lighthouse / Paint Timing:** **Not verified** — no headless Chrome/Chromium, Playwright browser binary, or Lighthouse CLI is installed in this build environment. Browser-specific INP, CLS, LCP, and GPU frame-rate measurements should be collected in CI with Playwright/Lighthouse once deployed.
