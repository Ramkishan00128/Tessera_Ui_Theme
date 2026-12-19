# Phase 11 Evidence Index — Tessera UI

Claim-by-claim trace mapping Phase 11 implementation & audit assertions directly to observed source files, line numbers, live command runs, and verification classifications.

---

## 1. Build, Typecheck, Lint & Packaging Claims

| Claim / Requirement | Primary Source / Artifact Evidence | Live Command Executed | Observed Result | Classification |
| :--- | :--- | :--- | :--- | :--- |
| Monorepo builds all 15 packages, apps & examples | `turbo.json`, `package.json`, `examples/nextjs-app/package.json`, `examples/react-vite/package.json` | `npm run build:all` | `Tasks: 20 successful, 20 total` (includes Next.js `16.5.1` Turbopack static prerender + TS check) | **`VERIFIED`** |
| Root docs portal & `apps/docs` Vite builds pass | `vite.config.ts`, `apps/docs/vite.config.ts`, `dist/index.html`, `apps/docs/dist/index.html` | `npm run build` | `682` modules built in `1.35s`; `apps/docs` `681` modules built | **`VERIFIED`** |
| Workspace & test TypeScript checks (`npm run typecheck && npm run typecheck:tests`) | `tsconfig.json`, `tsconfig.tests.json`, `tests/vitest-axe.d.ts`, `package.json`, `.github/workflows/ci.yml` | `npm run typecheck && npm run typecheck:tests` | `34/34` workspace tasks + all `11` root `tests/` suites exit `0` (prior `TS2345` at `phase11-security.test.tsx:167` now caught & fixed; `packages/*/tests/**` excluded as pre-existing `P3`) | **`PARTIALLY VERIFIED`** |
| ESLint & Prettier clean | `eslint.config.mjs`, `.prettierrc` | `npm run lint:code && npm run format:check` | `0` ESLint errors (`6` pre-existing Fast Refresh warnings); Prettier clean | **`VERIFIED`** |
| All 15 `@tessera-ui/*` packages pass `publint` with `.mjs` & `.d.mts` | `packages/*/package.json`, `packages/*/dist/` | `npm run publint` | `15/15` packages report `All good!` | **`VERIFIED`** |
| SemVer alignment & zero `workspace:*` leaks | `tooling/release-checks.mjs`, `packages/*/package.json` | `npm run check:versions` | `15/15` packages pass (`CLI 1.0.0`, `14` core packages `0.1.0`) | **`VERIFIED`** |
| Tarball contents exclude `src/`, `tests/`, `.env` | `tooling/release-checks.mjs`, `packages/*/package.json` (`files`) | `npm run check:tarballs` | `15/15` tarballs verified clean | **`VERIFIED`** |
| Changesets release dry-run configured cleanly | `.changeset/config.json`, `.github/workflows/release.yml` | `npm run release:dry-run` | All `15` public packages linked with `access: "public"` | **`VERIFIED`** |

---

## 2. Performance, Bundle Splitting & Benchmark Claims

| Claim / Requirement | Primary Source / Artifact Evidence | Live Command Executed | Observed Result | Classification |
| :--- | :--- | :--- | :--- | :--- |
| Root docs initial boot JS split into 8 preloaded chunks (`685,713 B` raw / `200,685 B` gzip) | `vite.config.ts:49-73`, `dist/index.html:25-33`, `src/App.tsx:34-60` | `npm run build && node tooling/phase11-benchmark.mjs` | Exact match: `initialJsRawBytes: 685713`, `initialJsGzipBytes: 200685`, `index-Ddtg1MRF.js` `77,499 B` raw (`21,391 B` gzip), CSS `198,485 B` raw (`29,406 B` gzip) | **`VERIFIED`** |
| Heavy JSON catalogs & interactive editors are deferred | `vite.config.ts:55-66`, `src/docs/PlaygroundEngine.tsx:1-250`, `src/App.tsx:34-60` | `npm run build && node tooling/phase11-benchmark.mjs` | Confirmed: no Monaco editor dependency; custom `<textarea>` + synchronous highlighter in lazy `PlaygroundEngine`; `docs-api-json` (`541.65 kB` raw / `43.55 kB` gzip) deferred (triggers Vite `>500 kB` chunk warning) | **`VERIFIED`** |
| 24/24 package & entry gzip budgets + optional peer isolation pass | `tooling/release-checks.mjs`, `packages/components/tsdown.config.ts`, `BUNDLE_SIZE_ANALYSIS.md` | `npm run check:bundles` | `24/24` gzip budgets pass; `framer-motion`/`motion/react` & `react-hook-form` absent from default entry chunks | **`VERIFIED`** |
| `BUNDLE_SIZE_REPORT.md` matches live artifact byte measurements | `BUNDLE_SIZE_REPORT.md:43,57-68` vs `BUNDLE_SIZE_ANALYSIS.md` | `npm run check:bundles && npm run check:tarballs` | Minor stale numbers in `BUNDLE_SIZE_REPORT.md` (`interactions` `72,990 B` vs `73,005 B`; `primitives` `65,021 B` vs `65,107 B`; `tokens` `28,071 B` vs `28,053 B`; etc.) | **`PARTIALLY VERIFIED`** |
| Registry parse, search, theme switch, and SSR micro-benchmarks pass | `tooling/phase11-benchmark.mjs` (`113` registry entries, `17` themes, `DataTable`/`Button` SSR) | `node tooling/phase11-benchmark.mjs` | Registry parse `20.04 ms`, API JSON parse `5.94 ms`, search `p50=0.207 ms / p95=0.597 ms`, theme switch `p50=0.013 ms / p95=0.024 ms`, 500-row DataTable SSR `27.61 ms` (`11,383 B`), 200 Button SSR `32.59 ms` | **`VERIFIED`** |
| Lighthouse / Core Web Vitals (LCP, INP, CLS) & FPS | — | `which chromium google-chrome playwright lighthouse` | Binaries missing from environment (`NOT VERIFIED — Chromium unavailable in the execution environment.`) | **`NOT VERIFIED`** |

---

## 3. Security Hardening Claims

| Claim / Requirement | Primary Source / Artifact Evidence | Live Command Executed | Observed Result | Classification |
| :--- | :--- | :--- | :--- | :--- |
| Playground JSX sandbox blocks `eval()`, event handlers, dangerous URI schemes, prototype keys, CSS injection, and parser DoS | `src/docs/jsxSandbox.tsx`, `tests/security/phase11-security.test.tsx:37-100` | `npx vitest run` | All negative exploit cases (`onClick`, `onmouseover`, `javascript:`, `&#x6a;avascript:`, `vbscript:`, `data:image/svg+xml`, `<toString>`, `__proto__`, `srcDoc`, `url()`, `expression()`, 40-deep nesting, 21k-char payload) blocked | **`VERIFIED`** |
| CLI, installer & CSS wiring block symlink escapes and path traversal | `packages/installer/src/engine.ts`, `packages/installer/src/css-wiring.ts`, `packages/cli/src/index.ts`, `packages/cli/src/migrate.ts`, `tests/security/phase11-security.test.tsx:102-145` | `npx vitest run` | Symlinked `evil.css`, `tessera.config.json`, and `escaped.tsx` cleanly rejected; external `secret.txt` remains untouched | **`VERIFIED`** |
| Theme CSS serialization & schema reject rule breakouts | `packages/themes/src/schema.ts:171-186`, `packages/themes/src/engine.ts:739-760`, `tests/security/phase11-security.test.tsx:148-156` | `npx vitest run` | Unsafe CSS selector ID & CSS property breakouts throw errors as asserted | **`VERIFIED`** |
| `LocalStorageThemeAdapter.load()` strips prototype-polluting keys, validates `activeThemeId`, preserves safe state, and handles malformed JSON | `packages/themes/src/engine.ts:595-608, 1066-1114`, `tests/security/phase11-security.test.tsx:151-249` | `npx vitest run tests/security/phase11-security.test.tsx --reporter=verbose` | Fixed string-key constructor, seeded `window.localStorage`, verified retrieval/parsing via spies, asserted `__proto__`/`constructor`/`prototype` stripping + `colorScheme: 'dark'` & custom theme survival + malformed JSON fallback (`4/4` pass, `0` skipped) | **`VERIFIED`** |
| Strict production CSP (`script-src 'self'`), `Referrer-Policy`, `/public/_headers`, `/public/health.json` | `vite.config.ts:12-28`, `apps/docs/vite.config.ts:13-29`, `dist/index.html:6,34`, `apps/docs/dist/index.html:6,21`, `public/_headers`, `public/health.json` | `npm run build && npx vitest run` | Build `<meta>` CSP excludes `unsafe-inline` for scripts and `unsafe-eval`; `style-src` permits `'unsafe-inline'`; font `<link>` in `src/App.tsx:78` restricts to `https://fonts.googleapis.com` (`schema.ts:159` also allows `fonts.bunny.net` and `use.typekit.net`); `getThemeInitScript()` inline IIFE needs CSP hash/nonce docs | **`PARTIALLY VERIFIED`** |
| Dependency vulnerabilities = 0 | `bun.lock`, `package.json` | `bun audit` | `No vulnerabilities found (checked 566 packages) [145.00ms]` | **`VERIFIED`** |

---

## 4. Accessibility, Framework Compatibility & Release Claims

| Claim / Requirement | Primary Source / Artifact Evidence | Live Command Executed | Observed Result | Classification |
| :--- | :--- | :--- | :--- | :--- |
| `vitest-axe` zero violations on showcase controls & contrast math across 8+14 themes | `tests/accessibility/a11y.test.tsx`, `tests/visual/theme-contract.test.ts:94-103`, `packages/themes/tests/themes.test.ts:34-69` | `npx vitest run` | Zero `vitest-axe` violations in jsdom; all built-in themes pass light/dark contrast checks and reduced-motion/forced-colors CSS safeguards | **`VERIFIED`** |
| `RovingFocusGroup` & `primitives.test.tsx` `act(...)` hygiene | `packages/primitives/src/roving-focus.tsx`, `packages/primitives/tests/primitives.test.tsx` | `npx vitest run` | `primitives.test.tsx` clean (`0` `act` warnings); remaining `act(...)` stderr warnings still appear in `components.test.tsx`, `phase6-signature.test.tsx`, and `a11y.test.tsx` | **`PARTIALLY VERIFIED`** |
| Screen reader announcements, live focus-visible geometry & real browser forced-colors | — | — | Requires live Chromium + screen reader / OS assistive testing (`NOT VERIFIED — Chromium unavailable in the execution environment.`) | **`NOT VERIFIED`** |
| Cross-framework `.tgz` tarball installs & `examples/nextjs-app` build | `tests/acceptance/phase11-tarball-frameworks.test.ts`, `tests/acceptance/npm-tarballs.test.ts`, `tests/acceptance/sample-projects.test.ts`, `examples/nextjs-app` | `npx vitest run && npm run build:all` | Real `.tgz` archives install cleanly in isolated temp dirs (`npm`), pass TS, plain JS, SSR, Tailwind v4, and RSC token safety; `example-nextjs-app` builds cleanly (`Next.js 16.5.1`). Tailwind v3 CLI compilation & `pnpm`/`yarn` live CLI runs not directly executed | **`PARTIALLY VERIFIED`** |
| CI/CD workflows handle absent `package-lock.json` and check build artifacts | `.github/workflows/ci.yml`, `.github/workflows/release.yml`, `CI_QUALITY_GATES_REPORT.md` | File inspection (`view_file`) | Conditional `npm ci` / `npm install --no-audit --no-fund`, `npm run build`, CSP/`_headers`/`health.json` assertions, and `NPM_CONFIG_PROVENANCE: 'true'` verified on disk; remote GitHub Actions execution not run | **`PARTIALLY VERIFIED`** |
| Cloud Run live deployment origin & `/health.json` check | `DEPLOYMENT_READINESS_REPORT.md`, active environment URLs | `curl -sI` | Both current and legacy Cloud Run URLs return `HTTP/2 302` auth redirect -> `/__cookie_check.html`; live app headers & health payload unreachable unauthenticated from sandbox | **`BLOCKED`** |
| Public npm publication & Git release tags | `NPM_RELEASE_READINESS_REPORT.md` | — | Explicitly deferred until maintainer sign-off | **`NOT APPLICABLE`** |
