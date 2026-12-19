# Production Readiness Audit — Tessera UI

**Audit Scope:** Full-ecosystem architectural, security, performance, accessibility, reliability, and distribution audit across Phases 0–10 outputs prior to release readiness sign-off.

---

## 1. Prioritized Findings & Resolution Status

| ID | Severity | Area | Finding | Resolution / Status |
| :--- | :---: | :--- | :--- | :--- |
| **P0-1** | **P0** | Docs Performance | Root documentation portal bundled `api-reference.json` (`865 KB`) and `registry-docs.json` (`492 KB`), all heavy Ecosystem/Studio views, `SearchDialog`, and `framerAdapter` into a single `3.1 MB` initial JS file. | **Resolved:** Split `src/docs/coverage.ts`, `registryData.ts`, and `apiReferenceData.ts`; added `React.lazy()` + `<Suspense>` across 9 secondary routes/modals, dynamic `framerAdapter` loading, and `vite.config.ts` `manualChunks`. Initial boot JS dropped **77.9%** to `685.7 KB` raw (`200.7 KB` gzip). |
| **P0-2** | **P0** | Playground Security | `src/docs/jsxSandbox.tsx` allowed string-valued `on*` event attributes, braced URI expressions (`href={"javascript:..."}`), `in` operator prototype property lookups, CSS `url()`/`expression()` styles, and unbounded recursion/source size. | **Resolved:** Added `Object.hasOwn()` lookup guards, blocked all `/^on[a-z]/i` handlers, enforced HTML entity decoding + dangerous scheme rejection on both literal & expression URI props, added safe `style` validation, and enforced `MAX_SOURCE_LENGTH=20000`, `MAX_AST_DEPTH=32`, `MAX_JSX_NODES=250`. |
| **P1-1** | **P1** | CLI & Installer Security | Path confinement was skipped on symlinked `tessera.config.json`, `tessera.json`, `package.json`, `cssEntry`, and `migrate` file walks before reads/writes. | **Resolved:** Enforced `assertSafeFileConfinement` in `planInstallation`, `executeInstallation`, `initTesseraProject`, `readLockfile`, `validateProjectInstallation`, `wireCssEntrypoint`, `runDoctorChecks`, and `runMigrations` (`entry.isSymbolicLink()` skip). |
| **P1-2** | **P1** | Theme Engine Security | Custom theme IDs weren't checked before emitting `[data-theme="<id>"]` selectors, CSS `isSafeCssValue` allowed `vbscript:`/`-moz-binding`/`behavior:`/`@import`, and `LocalStorageThemeAdapter` didn't strip prototype-polluting keys. | **Resolved:** Added `assertSafeThemeSelectorId`, hardened `isSafeCssValue` & custom property checks, and added `stripUnsafeKeys` + `activeThemeId` regex validation on `localStorage` load. |
| **P1-3** | **P1** | Web Security Headers & CSP | Production HTML lacked strict Content-Security-Policy, `Referrer-Policy`, and reference CDN headers (`_headers`) + health probe (`health.json`). | **Resolved:** Added `<meta name="referrer">` in `index.html` & `apps/docs/index.html`, build-time strict CSP `<meta>` injection in `vite.config.ts` & `apps/docs/vite.config.ts`, `/public/_headers`, and `/public/health.json`. |
| **P1-4** | **P1** | CI Workflow Reliability | `.github/workflows/ci.yml` and `release.yml` failed if `package-lock.json` was absent (`cache: npm` / `npm ci` without fallback) and didn't verify root Vite `npm run build` or CSP artifacts. | **Resolved:** Updated both workflows with lockfile fallback (`npm ci` when present, `npm install --no-audit --no-fund` otherwise), added `npm run build`, and added dist CSP/`_headers`/`health.json` assertions. |
| **P2-1** | **P2** | Primitives & Test Hygiene | `RovingFocusGroup` scheduled `setFallbackFirstId` via `queueMicrotask`, causing React Testing Library `act(...)` warnings. | **Resolved:** Replaced `queueMicrotask` with synchronous `mountedRef`-guarded update in `packages/primitives/src/roving-focus.tsx`; `primitives.test.tsx` now runs with zero `act(...)` warnings. |
| **P2-2** | **P2** | Docs Data Fidelity | `form-context` is categorized `type: "ui-component"` with empty `props` and `examples`, flagging 1 `incomplete` entry out of 113. | **Documented Honestly:** Left manifest un-inflated and documented transparently in `DOCUMENTATION_QUALITY_REPORT.md` & `DOCUMENTATION_COVERAGE_REPORT.md`. |
| **P3-1** | **P3** | External Font Governance | Dynamic `externalFontUrl` in `src/App.tsx` lacked protocol/origin allowlisting aligned with CSP. | **Resolved:** Added `isSafeExternalFontUrl` enforcing `https://fonts.googleapis.com` origin. |

---

## 2. Production Readiness Verdict

| Domain | Classification | Summary |
| :--- | :--- | :--- |
| Package Build, Types & Exports | **Verified** | 15/15 packages emit clean ESM, `.d.mts`, source maps, and pass `publint`. |
| Security Posture | **Verified** | All identified P0/P1/P2 input, path, CSS, storage, and sandbox vectors closed and regression-tested. |
| Performance & Bundle Budgets | **Verified** | 24/24 package budgets pass; initial docs JS cut by 77.9%. |
| Accessibility | **Verified (jsdom + axe)** | Contrast math + ARIA semantics + zero `vitest-axe` violations pass; screen-reader & live browser verification pending Chromium availability. |
| Release & CI Pipelines | **Verified locally; remote CI pending** | `release:dry-run` passes; workflows updated; GitHub runner execution pending git push. |
