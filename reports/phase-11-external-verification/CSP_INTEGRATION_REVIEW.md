# Strict CSP & `getThemeInitScript()` Integration Review — Tessera UI (Phase 11.6)

**Target API:** `getThemeInitScript(options)` in `packages/themes/src/engine.ts`  
**Portal Entry Points Reviewed:** `index.html`, `vite.config.ts`, `apps/docs/vite.config.ts`, `public/_headers`, `src/docs/guidesData.ts`  
**Overall Classification:** **`VERIFIED` (Static Portal Compliance) / `PARTIALLY VERIFIED` (Consumer Strict-CSP Documentation)**

---

## 1. Documentation Portal Strict-CSP Compliance (`VERIFIED`)

1. Neither root `index.html` nor `apps/docs/index.html` embeds `getThemeInitScript()` inline.
2. Both `vite.config.ts` and `apps/docs/vite.config.ts` inject a build-time `<meta http-equiv="Content-Security-Policy">` containing `script-src 'self'` (zero `'unsafe-inline'`, zero `'unsafe-eval'`) and `object-src 'none'`.
3. Interactive Playground compilation (`src/docs/jsxSandbox.tsx`) executes without `eval()` or `new Function()`, verified by unit XSS AST checks (`phase11-security.test.tsx`) and ready for real Chromium CSP verification in `tests/e2e/phase11/playground.spec.ts`.

---

## 2. Exact `getThemeInitScript()` Output & SHA-256 Digest Analysis

Verified deterministic script emitted by `@tessera-ui/themes` (`dist/index.mjs`):

```js
// getThemeInitScript() — 444 bytes
(function(){try{var d=document.documentElement;var raw=localStorage.getItem("tessera-theme");var p=raw?JSON.parse(raw):{};var t=p.theme||p.activeThemeId||"minimal";var s=p.colorScheme||"system";if(s==='system'){s=window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';}d.setAttribute('data-theme',t);d.setAttribute('data-color-scheme',s);if(s==='dark'){d.classList.add('dark');}else{d.classList.remove('dark');}}catch(e){}})();
```

| Invocation | Byte Length | Exact Strict-CSP `sha256` Source |
| :--- | :---: | :--- |
| `getThemeInitScript()` *(default)* | `444 B` | `'sha256-4/xAQGltHQy4xkQHIEJMR4PENhlwVL11f3TKOAGnThA='` |
| `getThemeInitScript({ defaultTheme: 'modern-light' })` | `449 B` | `'sha256-ayIZS1smGt+UH4MtY5EbCuDq5PU3i7ajG2UEbJczRg8='` |

---

## 3. Recommended Consumer Deployment Patterns (Without `'unsafe-inline'` in `script-src`)

1. **Next.js App Router (Per-Request Nonce — Recommended for Dynamic SSR):** Generate a random per-request nonce in `middleware.ts`, advertise `script-src 'self' 'nonce-<val>' 'strict-dynamic'`, read `x-nonce` via `await headers()` in `app/layout.tsx`, and pass `nonce={nonce}` to `<script dangerouslySetInnerHTML={{ __html: getThemeInitScript(...) }} />` alongside `suppressHydrationWarning` on `<html>`.
2. **Hash-Based Static Policy (Deterministic Theme Defaults):** Compute `'sha256-...'` over the exact string returned by `getThemeInitScript(options)` at build time and add that digest to `script-src`.
3. **Vite / Static SPA Same-Origin Classic Script:** Emit `getThemeInitScript(options)` to `/theme-init.js` during Vite build and load `<script src="/theme-init.js"></script>` in `<head>` (permitted by `script-src 'self'` with zero hashes or nonces).

---

## 4. Open Documentation & Minor Defense-in-Depth Proposals (`RSK-02`)

Per Phase 11.6 non-intrusive rules, `src/` and `packages/*/src/` were **not** modified directly; the following targeted edits are proposed for maintainer sign-off:
1. **Proposal (`src/docs/guidesData.ts:165, 218` & `packages/themes/README.md`):** Add strict-CSP (`nonce`, `sha256`, external `/theme-init.js`) examples, and add `suppressHydrationWarning` to `<Html lang="en">` in the Pages Router `_document.tsx` snippet (`guidesData.ts:218`).
2. **Proposal (`packages/themes/src/engine.ts` `getThemeInitScript`):** Restrict `t` read from `localStorage` with `/^[a-zA-Z0-9_-]+$/` and `s` to `'light' | 'dark'` before calling `setAttribute`, matching `LocalStorageThemeAdapter` validation.
3. **`style-src` Note:** Dynamic inline custom-property styles applied by `ThemeScope` currently rely on `style-src 'self' 'unsafe-inline'`; do **not** relax `script-src 'self'` to compensate.
