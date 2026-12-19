# CSP Final Review — Tessera UI (Phase 11.7)

**Overall Classification:** **`VERIFIED` (Local Built Portal Under `<meta>` Strict `script-src 'self'`)** / **`PARTIALLY VERIFIED` (Consumer `getThemeInitScript()` Docs & Live HTTP Header Verification)**

---

## 1. Real Chromium Verification Against Built Portal CSP (`dist/`)

When running `Google Chrome for Testing 155.0.8059.12` against production-built `dist/index.html` (which includes `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'">`):
- **Zero CSP console errors** across Overview, Guides, Components, Playground (including live JSX editing & XSS payloads), Registry Explorer, Motion Playground, Motion Catalog, and Theme Studio (`evidence/playwright-local/logs/*.telemetry.json`).
- **Only authorized external hosts requested:** `fonts.googleapis.com` and `fonts.gstatic.com` (`unexpectedExternalHosts: []`).
- **No `unsafe-eval` or `script-src 'unsafe-inline'` used.**

---

## 2. `getThemeInitScript()` Analysis (`packages/themes/src/engine.ts:1010-1016`)

1. **Documentation Portal:** Does **not** embed `getThemeInitScript()` inline in `index.html` or `apps/docs/index.html`, preserving `script-src 'self'`.
2. **SHA-256 Hash Strategy (Deterministic Options):**
   - `getThemeInitScript()` (`444 B`): `'sha256-4/xAQGltHQy4xkQHIEJMR4PENhlwVL11f3TKOAGnThA='`
   - `getThemeInitScript({ defaultTheme: 'modern-light' })` (`449 B`): `'sha256-ayIZS1smGt+UH4MtY5EbCuDq5PU3i7ajG2UEbJczRg8='`
3. **Nonce Strategy (Next.js App Router SSR):** Generate a per-request cryptographic nonce in `middleware.ts`, emit `script-src 'self' 'nonce-<val>' 'strict-dynamic'`, read it via `await headers()` in `app/layout.tsx`, and pass `nonce={nonce}` to `<script dangerouslySetInnerHTML={{ __html: getThemeInitScript(...) }} />` with `suppressHydrationWarning` on `<html>`.
4. **Vite SPA External-Script Strategy:** Emit `getThemeInitScript(...)` as a static classic file `/theme-init.js` during build and reference `<script src="/theme-init.js"></script>` under `script-src 'self'`.
5. **Minor Hardening Proposals (`RSK-02`, untouched per rule 15):**
   - Update `src/docs/guidesData.ts:165,218` and `packages/themes/README.md` with strict-CSP examples and add `suppressHydrationWarning` to Pages Router `<Html lang="en">` (`guidesData.ts:218`).
   - Add `/^[a-zA-Z0-9_-]+$/` validation for `t` and `'light' | 'dark'` check for `s` inside `getThemeInitScript()` before `setAttribute()`.
   - Note: `style-src` retains `'unsafe-inline'` due to dynamic CSS custom properties written by `ThemeScope` and `applyThemeToDocument` (`packages/themes/src/engine.ts:998-1001`).
   - Note: `packages/themes/src/schema.ts:159` permits `fonts.bunny.net` and `use.typekit.net` (`HYG-05`), whereas default CSP restricts fonts to Google Fonts — document CSP host extensions for custom font providers.
