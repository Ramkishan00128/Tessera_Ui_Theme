# Phase 11 Final Walkthrough — Tessera UI

An operator-friendly walkthrough summarizing what Phase 11 delivered, what was independently verified in this audit, security/performance/accessibility outcomes, what remains unverified, and the exact steps required before release approval and publishing.

---

## 1. What Phase 11 Changed

Phase 11 hardened the existing Tessera UI workspace (Phases 0–10) without changing public component APIs or starting Phase 12:

- **Playground Code-Splitting & Lazy Loading:** Split `src/docs/data.ts` into lightweight `coverage.ts` plus async `registryData.ts` and `apiReferenceData.ts`, lazy-loaded 8 secondary routes + `SearchDialog` + `framerAdapter`, and configured `manualChunks` in root `vite.config.ts`.
- **JSX Sandbox Hardening (`src/docs/jsxSandbox.tsx`):** Eliminated `in` prototype lookups via `Object.hasOwn()`, blocked `on*` event handler attributes/expressions, blocked HTML-entity obfuscated `javascript:` / `vbscript:` / `data:text/html` / `data:image/svg+xml` schemes, blocked `srcDoc`/`__proto__`/`constructor`/`prototype`, validated CSS inline styles (`url()`, `expression()`), and enforced parser limits (`20,000` chars, depth `32`, `250` nodes).
- **CLI & Installer Confinement:** Enforced symlink and path boundary checks (`assertSafeFileConfinement`) across installer targets, CSS entry wiring, `doctor`, and migration file walks (`entry.isSymbolicLink()` skip).
- **Theme Engine Security:** Added safe theme selector checks (`assertSafeThemeSelectorId`), tightened CSS injection guards (`isSafeCssValue`), and added prototype-key stripping (`stripUnsafeKeys`) plus `activeThemeId` format checks in `LocalStorageThemeAdapter.load()`.
- **Web Headers & CSP:** Added strict build-only CSP `<meta>` tags (`script-src 'self'`), `Referrer-Policy`, `/public/_headers`, `/public/health.json`, and Google Fonts HTTPS origin checks in `src/App.tsx`.
- **Accessibility & CI Reliability:** Eliminated `queueMicrotask` `act(...)` warnings in `RovingFocusGroup`, added CI fallback for environments without `package-lock.json`, and added security + `.tgz` framework acceptance test suites + `tooling/phase11-benchmark.mjs`.

---

## 2. What Was Independently Verified

Running live commands across the repository directly reproduced:
- **Builds:** `npm run build:all` (`20/20` Turborepo tasks, including Next.js `16.5.1` Turbopack example), `npm run build` (`682` modules, `1.35s`), and `apps/docs` (`681` modules) all pass.
- **Code Quality & Packaging:** `npm run lint:code` (`0` errors), `npm run format:check`, `npm run publint` (`15/15`), `npm run check:versions` (`15/15`), `npm run check:tarballs` (`15/15`), `npm run check:bundles` (`24/24`), and `npm run release:dry-run` all exit `0`.
- **Dependencies:** `bun audit` checked `566` packages with `0` vulnerabilities.
- **Tests:** Sequential `npx vitest run` passed all **`35` files / `169` tests** (`168.08s`, `0` skipped, `0` failed).

---

## 3. Performance Measurements (Live Build & Benchmark Reproduction)

- **Root Documentation Portal (`dist/`):**
  - Initial boot JS (`8` preloaded chunks in `dist/index.html`): **`685,713 B` raw (`200,685 B` gzip)** (down from `~3.1 MB` monolithic bundle).
  - Entry shell (`index-Ddtg1MRF.js`): **`77,499 B` raw (`21,391 B` gzip)**.
  - Initial CSS (`index-C4b5L8Sp.css`): **`198,485 B` raw (`29,406 B` gzip)**.
  - Deferred lazy payload (`31` total chunks): `2,391,231 B` raw (`480,419 B` gzip), isolating `docs-api-json` (`541.65 kB` raw / `43.55 kB` gzip), `docs-registry-json`, `PlaygroundEngine` (uses custom `<textarea>` + synchronous JSX highlighter — no Monaco dependency), `ThemeStudio`, and `motion-vendor`.
- **Micro-Benchmarks (`node tooling/phase11-benchmark.mjs`):**
  - Registry JSON parse (113 items): **`20.04 ms`**; API JSON parse (15 packages): **`5.94 ms`**.
  - Registry search latency: **`p50 = 0.207 ms`, `p95 = 0.597 ms`**.
  - 17-theme switch CSS var compute (`200` iterations): **`p50 = 0.013 ms`, `p95 = 0.024 ms`**.
  - 500-row `DataTable` SSR: **`27.61 ms`** (`11,383 B`); 200 `Button` SSR: **`32.59 ms`**.

---

## 4. Security & Accessibility Highlights

- **Verified by Test + Code Inspection:** JSX sandbox exploit payloads, CLI/installer/migration symlink escapes, theme selector breakouts, strict `script-src 'self'` CSP `<meta>`, and Google Fonts URL allowlisting in `App.tsx` are verified.
- **Important Security Test Caveat Found:** `packages/themes/src/engine.ts:1077-1110` *does* strip `__proto__`/`constructor`/`prototype` and validate `activeThemeId` during `LocalStorageThemeAdapter.load()`, **but** `tests/security/phase11-security.test.tsx:167` calls `new LocalStorageThemeAdapter({ storage: ... })` against a constructor expecting a `string` key. Because `tsconfig.json` excludes `tests/`, `typecheck` missed this bug and the test passed without parsing `maliciousJson`. Fixing this 10-line PoC test is required before approval.
- **Accessibility Verified in JSDOM:** Zero `vitest-axe` violations (`tests/accessibility/a11y.test.tsx`), clean `primitives.test.tsx` (`0` `act` warnings), contrast checks across all `17` built-in themes + `prefers-reduced-motion` and `forced-colors` CSS tokens. Non-primitives test suites still log a few `act(...)` warnings.

---

## 5. What Was NOT Verified

- **Headless Browser / Lighthouse / Real-Device Telemetry:** Chromium, Playwright, and Lighthouse are not installed in this environment (`NOT VERIFIED — Chromium unavailable in the execution environment.`).
- **Live Cloud Run Origin Headers & `/health.json`:** Both preview URLs sit behind an unauthenticated `HTTP/2 302` auth gate when probed via `curl`.
- **`pnpm` / `yarn` CLI Execution & Tailwind v3 PostCSS Compilation:** `pnpm` is absent; Tailwind v3 consumer test checks config + CSS bundling without executing Tailwind v3 PostCSS CLI.
- **Remote GitHub Actions Execution & Public npm Publishing:** No remote CI trigger, npm publish, or git tag was run.

---

## 6. Exact Pre-Publish & Pre-Approval Action Plan

1. **Fix PoC Test (`P1-01`):** Update `tests/security/phase11-security.test.tsx:166-177` to populate `window.localStorage` directly with the string key and pass that key string to `new LocalStorageThemeAdapter(...)`, then re-run `npx vitest run`.
2. **Enable Test Typechecking (`P2-01`):** Add `tsconfig.tests.json` (or include `tests/` in a dedicated CI typecheck step).
3. **Sync Minor Doc Drift (`P3-03`):** Refresh stale byte counts in `BUNDLE_SIZE_REPORT.md` to match `BUNDLE_SIZE_ANALYSIS.md` and update the `14` -> `17` theme comment in `tooling/phase11-benchmark.mjs:118`.
4. **Run Browser Verification (`P1-02`):** Execute `PHASE_11_BROWSER_VERIFICATION_CHECKLIST.md` in a Chromium-enabled runner.
5. **Deploy & Verify Live Origin (`P2-02`):** Ensure reverse-proxy/edge headers mirror `/public/_headers` and verify `curl -sI` against an authenticated staging URL + `/health.json`.
6. **Maintainer Approval & Release:** Only after steps 1–5 are green, merge changesets and run `.github/workflows/release.yml` (with npm OIDC provenance) to publish all 15 `@tessera-ui/*` packages.
