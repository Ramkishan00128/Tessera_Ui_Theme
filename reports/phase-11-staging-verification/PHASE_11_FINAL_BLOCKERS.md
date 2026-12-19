# Phase 11 Final Blockers Register — Tessera UI (Phase 11.5)

Unresolved blockers and open verification/operational risks preventing an immediate **`PRODUCTION READY`** certification at the conclusion of Phase 11.5.

---

## Release-Blocking Verification Gaps (`C` — Requires Staging Execution / Remediation Before Release)

| ID | Severity | Area | Finding & Observed Evidence | Required Action Before Release |
| :--- | :---: | :--- | :--- | :--- |
| **BLK-01** | **Blocker** | Real Browser Execution (`BROWSER_VERIFICATION_REPORT.md`) | Chromium (`chromium`, `google-chrome`) and `playwright` are missing (`evidence/environment-and-cloudrun-probe.log`). Zero real browser runs verified the Docs Portal, Playground, Theme Studio, console errors, network requests, or `1440×900` / `1024×768` / `768×1024` / `390×844` responsive viewports. | Execute `PHASE_11_BROWSER_VERIFICATION_CHECKLIST.md` in a Chromium-capable CI/staging runner with screenshots and console logs. |
| **BLK-02** | **Blocker** | Lighthouse & Core Web Vitals (`LIGHTHOUSE_PERFORMANCE_REPORT.md`) | `lighthouse` binary and Chromium missing (`npx --no-install lighthouse --version` exited `1`). Zero Lighthouse runs (`0/3`) verified LCP, FCP, TBT, CLS, Speed Index, or real main-thread performance. | Run 3 desktop & mobile Lighthouse passes against deployed staging origin and confirm metrics/thresholds. |
| **BLK-03** | **Blocker** | Live Cloud Run Origin & HTTP Security Headers (`CLOUD_RUN_DEPLOYMENT_VERIFICATION.md`, `HTTP_SECURITY_HEADERS_REPORT.md`) | Dev URL returns `HTTP/2 302` auth gate; Shared URL & `/health.json` return **`HTTP/2 404`**; Cloud Run does not natively interpret `/public/_headers` (so HTTP `CSP`, `HSTS`, `X-Content-Type-Options`, `Permissions-Policy`, `Referrer-Policy`, and `Cache-Control` remain unverified live). | Deploy staging artifact behind Cloud Run/CDN proxy configured with equivalent security headers; confirm HTTP `200` on `/` & `/health.json` via authorized session. |

---

## Moderate Operational, Accessibility & Documentation Gaps (`P2`)

| ID | Severity | Area | Finding | Recommendation |
| :--- | :---: | :--- | :--- | :--- |
| **RSK-01** | **P2** | Accessibility Staging & Coverage (`ACCESSIBILITY_STAGING_REPORT.md`) | `Analytics Bento Block`, `Auth Card Block`, and `FormContext` lack `axe()` test harnesses; `ParticleCanvas` canvas draws stubbed in JSDOM; live screen-reader (VoiceOver/NVDA) and `forced-colors: active` visual checks untested. | Add `axe()` coverage for blocks/utility and run live `@axe-core/playwright` + manual screen-reader/forced-colors checks in Chromium staging. |
| **RSK-02** | **P2** | CSP Theme Init Documentation (`CSP_THEME_INITIALIZATION_REVIEW.md`) | `getThemeInitScript()` inline snippet is blocked by strict `script-src 'self'` without nonce/SHA-256 hash; `guidesData.ts` Next.js guides omit CSP hash/nonce instructions and Pages Router guide omits `suppressHydrationWarning`. | Update `packages/themes/README.md` and `src/docs/guidesData.ts` with SHA-256 hash, Next.js nonce middleware, and Vite external-script instructions. |
| **RSK-03** | **P2** | Toolchain & Tailwind v3 Coverage (`FRAMEWORK_COMPATIBILITY_FINAL_REPORT.md`) | `pnpm` binary unavailable (`MISSING`); Tailwind CSS v3 PostCSS CLI compilation not executed live against `tailwindcss@3` (`4.3.5` installed in repo). | Run `pnpm` and isolated Tailwind v3 PostCSS CLI smoke fixture in CI matrix. |

---

## Minor Pre-Existing Hygiene & Drift Items (`P3`)

| ID | Severity | Area | Finding | Recommendation |
| :--- | :---: | :--- | :--- | :--- |
| **HYG-01** | **P3** | Report Byte Drift (`BUNDLE_REPORT_RECONCILIATION.md`) | `BUNDLE_SIZE_REPORT.md` has minor stale byte values vs live `check:bundles` / `check:tarballs` (`interactions` +15 B, 10 tarballs +/- 2–86 B). | Sync `BUNDLE_SIZE_REPORT.md` with `tooling/release-checks.mjs` output. |
| **HYG-02** | **P3** | Package Test Typecheck (`FRAMEWORK_COMPATIBILITY_FINAL_REPORT.md`) | Untouched `packages/components/tests/` & `packages/motion/tests/` have 4 pre-existing strictness lines excluded from `tsconfig.tests.json`. | Fix 4 lines (`basic.test.tsx`, `phase6-data.test.tsx`, `motion.test.tsx`) and include `packages/*/tests/**` in `tsconfig.tests.json`. |
| **HYG-03** | **P3** | Test `act()` Warnings & Timeout Headroom | `vitest.log` emits 7 `act(...)` warnings (`PopoverContent`, `Presence`, `MorphingContainer`, `ComboboxContent`); `sample-projects.test.ts` `Project A` runs in `~3.99s` / `5.0s` default timeout. | Wrap async updates cleanly in `act(...)` and set explicit `15_000ms` timeout on `sample-projects.test.ts` tests. |
| **HYG-04** | **P3** | Lazy Chunk Size Warning | `docs-api-json` (`541.65 kB` raw / `43.55 kB` gz) triggers Vite `> 500 kB` chunk warning; `apps/docs/vite.config.ts` lacks `manualChunks`. | Split API reference JSON per package in Phase 12+ and add `manualChunks` to `apps/docs/vite.config.ts`. |
| **HYG-05** | **P3** | External Font Schema Alignment | `packages/themes/src/schema.ts:159` allows `fonts.bunny.net` and `use.typekit.net`, while `src/App.tsx:78` & CSP restrict to `fonts.googleapis.com`. | Align `schema.ts` allowlist or document CSP extension when using non-Google font hosts. |
