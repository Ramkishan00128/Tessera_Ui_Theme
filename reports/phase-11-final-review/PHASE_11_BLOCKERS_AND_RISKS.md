# Phase 11 Blockers and Risks Register — Tessera UI

All unresolved blockers, verification defects, architectural discrepancies, and operational risks identified during the independent Phase 11 final audit are ranked by severity (`P0`–`P3`).

---

## Summary Count

- **P0 (Critical Blocking):** `0` codebase defects (`1` environment boundary: Chromium unavailable for live browser verification)
- **P1 (Required Remediation Before Public Release Approval):** `1` (`P1-02` browser telemetry; `P1-01` **RESOLVED**)
- **P2 (Moderate Operational / Verification Gaps):** `3` (`P2-01` **RESOLVED** for root `tests/**`)
- **P3 (Minor Documentation / Hygiene Discrepancies):** `7`

---

## Detailed Findings Register

### P1-01 — RESOLVED: Broken PoC Security Test in `tests/security/phase11-security.test.tsx`
- **Area:** Security Verification & Test Hygiene (**`VERIFIED` after remediation**)
- **Resolution:** Updated `tests/security/phase11-security.test.tsx:151-249` to construct `new LocalStorageThemeAdapter(storageKey)` using its real string key contract, seed `window.localStorage` directly with raw JSON containing literal `"__proto__"`, `"constructor"`, and `"prototype"` keys, verify actual retrieval and parsing via spies, confirm prototype-key removal and `activeThemeId` rejection alongside survival of legitimate non-default state (`colorScheme: 'dark'`, valid custom theme, valid snapshot), and verify safe malformed JSON fallback. Added `tsconfig.tests.json` + `npm run typecheck:tests` (which caught `TS2345` prior to the fix and passes cleanly after).

### P1-02 — Headless Browser, Lighthouse, Core Web Vitals & Live Axe Telemetry Unavailable
- **Area:** Browser Performance, Visual Rendering & Live Accessibility Verification
- **Evidence:** `which chromium google-chrome playwright lighthouse` returned non-zero in the execution environment; zero browser tests ran.
- **Impact:** Real LCP, INP, CLS, GPU compositor FPS during Framer/GSAP motion presets, focus-visible geometry, high-contrast/forced-colors rendering, live CSP console violation absence, and mobile/desktop responsive layouts remain **`NOT VERIFIED`**.
- **Targeted Remediation:** Execute `PHASE_11_BROWSER_VERIFICATION_CHECKLIST.md` in a Chromium-capable staging/CI runner prior to public release.

---

### P2-01 — PARTIALLY RESOLVED: Dedicated Test Typechecking Added (`tsconfig.tests.json`); `packages/*/tests/**` Pre-Existing Strictness Remaining (`P3-07`)
- **Area:** Type Safety & CI Quality Gates
- **Resolution:** Added `/tsconfig.tests.json`, `/tests/vitest-axe.d.ts`, `npm run typecheck:tests`, included `npm run typecheck:tests` in `package.json` `verify`, and updated `.github/workflows/ci.yml`. All 11 root `tests/` suites now compile cleanly under `tsc --noEmit -p tsconfig.tests.json` (`exit 0`). Pre-existing strictness issues inside untouched `packages/components/tests/` and `packages/motion/tests/` are tracked under `P3-07`.

### P2-02 — Live Cloud Run Deployment Origin Unreachable Unauthenticated & `_headers` Non-Native on Cloud Run
- **Area:** Deployment & HTTP Security Headers
- **Evidence:**
  - `curl -sI` on both `ais-dev-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app` and `ais-dev-xnvcxilwrm7sxv4p6iaa4j-1009748908543.asia-southeast1.run.app` returned `HTTP/2 302` redirect to `/__cookie_check.html`.
  - `/public/_headers` uses Cloudflare Pages / Netlify `_headers` syntax, which Cloud Run static/Node runtimes do not parse automatically.
- **Impact:** HTTP-level headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options`, `Permissions-Policy`, `Strict-Transport-Security`, immutable cache rules) and `/health.json` readiness cannot be verified on the live deployment from this sandbox, and require explicit server/proxy configuration if deployed outside Cloudflare/Netlify.
- **Targeted Remediation:** Configure equivalent HTTP security headers in the Cloud Run server/reverse-proxy config and verify headers + `/health.json` after staging deployment.

### P2-03 — Inline Theme Init Script (`getThemeInitScript`) vs Strict `script-src 'self'` CSP & `style-src 'unsafe-inline'`
- **Area:** Security Policy / Consumer Guidance
- **Evidence:** `packages/themes/src/engine.ts:1010-1016`, `vite.config.ts:22`, `apps/docs/vite.config.ts:23`.
- **Impact:**
  1. `dist/index.html` and `apps/docs/dist/index.html` omit inline scripts cleanly (`script-src 'self'`), **but** consumers embedding `getThemeInitScript()` inline in SSR HTML under `script-src 'self'` will hit CSP violations unless they add a SHA-256 hash or nonce.
  2. `style-src` retains `'unsafe-inline'` because `ThemeScope` and `applyThemeToDocument` apply inline CSS custom properties.
- **Targeted Remediation:** Document the exact CSP `'sha256-...'` / nonce setup requirement alongside `getThemeInitScript()` in docs and guides.

### P2-04 — Cross-Framework Packaging Gaps (`pnpm`, `yarn`, Tailwind v3 PostCSS CLI)
- **Area:** Ecosystem Compatibility
- **Evidence:** `pnpm` binary is absent from container; `sample-projects.test.ts` Project F and `npm-tarballs.test.ts` Test E validate Next.js + Tailwind v3 config patterns via `esbuild`/`tsc` rather than running the actual `tailwindcss@3` PostCSS CLI (`tailwindcss@4.3.3` is installed in workspace `node_modules`).
- **Impact:** Real `pnpm install` / `yarn add` workspace resolution and real PostCSS Tailwind v3 plugin execution remain **`NOT VERIFIED`** live, though real `npm` `.tgz` consumption and Next.js `16.5.1` (`Tailwind v4`) builds are verified.
- **Targeted Remediation:** Add a CI matrix leg testing `pnpm` and an isolated Tailwind v3 PostCSS CLI smoke fixture.

---

### P3-01 — Remaining `act(...)` React Testing Library Warnings Outside `primitives.test.tsx`
- **Area:** Test Suite Hygiene
- **Evidence:** Running `npx vitest run` still logs React `act(...)` warnings in `packages/components/tests/components.test.tsx` (`Presence`), `packages/components/tests/phase6-signature.test.tsx` (`MorphingContainer`), and `tests/accessibility/a11y.test.tsx` (`ComboboxContent`, `Presence`), plus JSDOM `HTMLCanvasElement.getContext()` notices.
- **Impact:** Non-failing noise in test stderr; hides future async state warnings.

### P3-02 — Tight Test Timeouts Under CPU Contention (`package-ecosystem.test.ts:96`, `sample-projects.test.ts:174`)
- **Area:** Test Reliability
- **Evidence:** Under high parallel Vitest / `npm pack` worker contention, `tests/packaging/package-ecosystem.test.ts:96` once hit its `30,000ms` timeout, and `tests/acceptance/sample-projects.test.ts:174` (`Project A`, taking `3,990ms` even standalone) once hit Vitest's `5,000ms` default per-test timeout; standalone sequential `npx vitest run` passed all `35/35` files (`169/169` tests) cleanly in `156.03s`.
- **Impact:** Flaky timeout risk on contended CI runners when multi-subprocess CLI + `tsc` tests share CPU with 35 isolated workers.

### P3-03 — Stale Byte Values in `BUNDLE_SIZE_REPORT.md` & Stale Comment in `phase11-benchmark.mjs`
- **Area:** Documentation Accuracy
- **Evidence:** `BUNDLE_SIZE_REPORT.md:43,57-68` reports slight pre-hardening tarball/chunk numbers (e.g., `primitives` `65,021 B` vs live `65,107 B`; `interactions` `72,990 B` vs live `73,005 B`; `BUNDLE_SIZE_ANALYSIS.md` is current). `tooling/phase11-benchmark.mjs:118` comment says `14 built-in themes` while testing all `17` unique entries in `ALL_BUILTIN_THEMES`.
- **Impact:** Minor numerical drift between sibling docs.

### P3-04 — External Font Allowlist Divergence (`schema.ts` vs `App.tsx` + CSP)
- **Area:** Theme Schema / CSP Consistency
- **Evidence:** `packages/themes/src/schema.ts:159` allows `fonts.googleapis.com`, `fonts.bunny.net`, and `use.typekit.net`, whereas `src/App.tsx:78` and the production CSP restrict font links/stylesheets strictly to `fonts.googleapis.com` / `fonts.gstatic.com`.
- **Impact:** Safe at runtime (`App.tsx` ignores non-Google font URLs), but themes exported with `bunny.net` or `typekit.net` font URLs validate cleanly in `@tessera-ui/themes` yet silently fail to load in the docs portal.

### P3-05 — Large Lazy Chunk Warning (`docs-api-json` `541.65 kB` Raw) & Missing `manualChunks` in `apps/docs`
- **Area:** Documentation Build Optimization
- **Evidence:** Both `npm run build` and `apps/docs` emit Vite's `> 500 kB` chunk warning for `docs-api-json` / `apiReferenceData` (`541.65 kB` raw / `43.55 kB` gzip). Additionally, `apps/docs/vite.config.ts` lacks `vite.config.ts`'s `manualChunks` split, producing a larger initial `index` chunk (`423.11 kB` raw / `126.60 kB` gzip) for standalone `apps/docs`.
- **Impact:** Non-blocking on initial root portal boot (`docs-api-json` is lazy-loaded only on API Reference visit), though worth splitting by package in Phase 12+.

### P3-06 — Known Unmodified Repository Boundaries (Pre-Existing)
- No committed `package-lock.json` (`bun.lock` used locally; CI falls back to `npm install --no-audit --no-fund`).
- `form-context` registry item remains flagged `incomplete` (`1/113`) and `2` blocks (`analytics-bento`, `auth-card`) lack npm package exports, as transparently documented in `DOCUMENTATION_QUALITY_REPORT.md`.
### P3-07 — Pre-Existing Strict TypeScript Issues Inside Untouched `packages/*/tests/**`
- **Area:** Package Unit Test Type Safety
- **Evidence:** Running `tsconfig.tests.json` across `packages/*/tests/**` revealed 4 pre-existing strictness errors in untouched Phase 3–6 package test files (`packages/components/tests/basic.test.tsx:133`, `packages/components/tests/phase6-data.test.tsx:291`, and `packages/motion/tests/motion.test.tsx:198,203,307`).
- **Impact:** Untouched during narrow Phase 11 security remediation; resolve and expand `tsconfig.tests.json` to include `packages/*/tests/**/*.ts(x)` in a follow-up cleanup.
