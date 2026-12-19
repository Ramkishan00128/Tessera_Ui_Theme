# CSP and Theme Initialization Review — Tessera UI (Phase 11.5)

**Target API:** `getThemeInitScript(options)` in `packages/themes/src/engine.ts:1004-1016`  
**Overall Classification:** **`PARTIALLY VERIFIED`** *(Script logic is compact and avoids DOM XSS via `setAttribute`; however, inline execution conflicts with strict `script-src 'self'` CSP unless paired with a nonce or SHA-256 hash, and existing documentation omits strict-CSP setup guidance)*

---

## 1. Script Inspection & Strict CSP Compatibility

Exact generated output from `@tessera-ui/themes` (`packages/themes/dist/index.mjs`):

```js
// Default options: getThemeInitScript() — 444 bytes
(function(){try{var d=document.documentElement;var raw=localStorage.getItem("tessera-theme");var p=raw?JSON.parse(raw):{};var t=p.theme||p.activeThemeId||"minimal";var s=p.colorScheme||"system";if(s==='system'){s=window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';}d.setAttribute('data-theme',t);d.setAttribute('data-color-scheme',s);if(s==='dark'){d.classList.add('dark');}else{d.classList.remove('dark');}}catch(e){}})();
```

### CSP Policy Compatibility Findings
- **Does `dist/index.html` (docs portal) embed it inline?** **No.** Neither root `index.html` nor `apps/docs/index.html` injects `getThemeInitScript()` inline; both portals stay compatible with `script-src 'self'`.
- **What happens when consumers follow `src/docs/guidesData.ts:165` (`Next.js App Router`) under strict CSP?**
  - Adding `<script dangerouslySetInnerHTML={{ __html: getThemeInitScript({ defaultTheme: 'modern-light' }) }} />` is **blocked** by `script-src 'self'` unless authorized via **SHA-256 hash** or **CSP nonce** (we must NOT add `'unsafe-inline'` to `script-src`).

---

## 2. Concrete Strict-CSP Integration Patterns (Without Weakening CSP)

### A. Hash-Based CSP (Recommended for Static / Deterministic Configs)
Because `getThemeInitScript(options)` is deterministic for fixed `options`, compute and allowlist its exact SHA-256 digest in `Content-Security-Policy` `script-src`:

| Options | Length | Computed SHA-256 CSP Source (`VERIFIED` via Node `crypto`) |
| :--- | :---: | :--- |
| `getThemeInitScript()` *(default)* | `444 B` | `'sha256-4/xAQGltHQy4xkQHIEJMR4PENhlwVL11f3TKOAGnThA='` |
| `getThemeInitScript({ defaultTheme: 'modern-light' })` *(used in `guidesData.ts`)* | `449 B` | `'sha256-ayIZS1smGt+UH4MtY5EbCuDq5PU3i7ajG2UEbJczRg8='` |

```text
Content-Security-Policy: default-src 'self'; script-src 'self' 'sha256-4/xAQGltHQy4xkQHIEJMR4PENhlwVL11f3TKOAGnThA='; ...
```
*Note:* Hash-based allowlisting allows zero dynamic SSR middleware overhead, but **any** change to `options` or `@tessera-ui/themes` script text alters the SHA-256 hash and must be updated in CI/build headers.

### B. Nonce-Based CSP (Recommended for Next.js SSR / App Router)
Generate a per-request cryptographic nonce in Next.js `middleware.ts`, expose it on the `Content-Security-Policy` header (`script-src 'self' 'nonce-<random>' 'strict-dynamic'`), read it via `headers()` inside `app/layout.tsx`, and pass it directly:

```tsx
// app/layout.tsx (force-dynamic or nonce-aware SSR)
import { headers } from 'next/headers';
import { getThemeInitScript } from '@tessera-ui/themes';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: getThemeInitScript({ defaultTheme: 'modern-light' }) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

### C. Vite SPA External-Script Integration (Recommended for `script-src 'self'` Without Inline Scripts)
For static Vite SPAs (where per-request nonces are unavailable and exact hashes may drift across theme defaults), emit `getThemeInitScript(...)` during build into a static same-origin classic file (e.g., `public/theme-init.js` or Vite `transformIndexHtml` asset emission) and reference it via `<script src="/theme-init.js"></script>` in `index.html` `<head>` before body render. Same-origin external scripts execute under `script-src 'self'` with zero inline exemptions.

---

## 3. Security & Hydration Implications

1. **Hydration Warning Handling:** Because `getThemeInitScript()` mutates `data-theme`, `data-color-scheme`, and `class="dark"` on `<html>` before React hydrates, SSR consumers **must** set `suppressHydrationWarning` on `<html>` (present in `guidesData.ts:163`, **omitted** in `guidesData.ts:218` Pages Router `_document.tsx` example).
2. **`localStorage` Value Validation Minor Hardening Opportunity (`P3`):** `getThemeInitScript()` passes `p.theme || p.activeThemeId` directly to `d.setAttribute('data-theme', t)` without regex validation. While `setAttribute` is safe against HTML/script execution, adding `/^[a-zA-Z0-9_-]+$/` + `'light'|'dark'` checks inside the init script prevents tampered storage values from leaving arbitrary `data-theme` attributes before React mounts.
3. **`style-src` Note:** Current CSP policies in `vite.config.ts`, `apps/docs/vite.config.ts`, and `/public/_headers` retain `'unsafe-inline'` under `style-src` due to dynamic inline CSS custom properties written by `ThemeScope` and `applyThemeToDocument` (`packages/themes/src/engine.ts:998-1001`).

---

## 4. Documentation Gap Identified (`P2`)

- **Observed Gap:** Neither `src/docs/guidesData.ts` (`nextjs-app-router`, `nextjs-pages-router`), `packages/themes/README.md`, `THEME_API_REFERENCE.md`, nor `SSR_COMPATIBILITY_REPORT.md` documents how to configure CSP nonces, SHA-256 hashes, or external `/theme-init.js` when deploying with `script-src 'self'`. Additionally, `guidesData.ts:218` Pages Router example omits `suppressHydrationWarning` on `<Html>`.
- **Recommended Correction:** Add a dedicated "Strict CSP (`nonce` / `sha256` / external script)" section to `packages/themes/README.md` and `src/docs/guidesData.ts` prior to release documentation sign-off.
