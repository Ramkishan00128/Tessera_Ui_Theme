# Security Audit Report — Tessera UI

**Audit Scope:** Full-ecosystem security review across browser JSX sandbox, CLI & installer filesystem operations, theme CSS/persistence serialization, web CSP & headers, external font loading, and npm dependency graph.

---

## 1. Security Audit Summary by Domain

| Domain | Risk Addressed | Hardening Implemented | Verification |
| :--- | :--- | :--- | :--- |
| **Live JSX Sandbox (`src/docs/jsxSandbox.tsx`)** | Script/event handler injection, obfuscated URI schemes, prototype property lookup, CSS `url()`/`expression()` injection, parser DoS | Replaced `in` with `Object.hasOwn()`, blocked all `/^on[a-z]/i`, decoded entities & rejected `javascript:`/`vbscript:`/`data:text/html`/`data:image/svg+xml` in string & braced expressions, enforced `isSafeStyleScalar`, added bounds (`20,000` chars, depth `32`, `250` nodes). | **Verified** (`tests/security/phase11-security.test.tsx`) |
| **CLI & Installer (`packages/installer`, `packages/cli`)** | Symlink escape & path traversal on config, lockfile, `package.json`, `cssEntry`, and migration file walks | Enforced `assertSafeFileConfinement` across `initTesseraProject`, `planInstallation`, `executeInstallation`, `validateProjectInstallation`, `readLockfile`, `wireCssEntrypoint`, `runDoctorChecks`, and `runMigrations` (`entry.isSymbolicLink()` skip). | **Verified** (`tests/security/phase11-security.test.tsx`) |
| **Theme Engine & Storage (`packages/themes`)** | CSS rule breakout via theme IDs or token values; prototype pollution via crafted `localStorage` JSON | Enforced `assertSafeThemeSelectorId`, tightened `isSafeCssValue` against `{ } ; vbscript: -moz-binding behavior: @import`, validated custom prop names, stripped `__proto__`/`constructor`/`prototype` on `LocalStorageThemeAdapter.load()`. | **Verified** (`tests/security/phase11-security.test.tsx`) |
| **Web CSP, Referrer & External Fonts** | Missing browser CSP/referrer controls; unconstrained `externalFontUrl` in themes | Added strict build-only CSP `<meta>` in `vite.config.ts` & `apps/docs/vite.config.ts` (`script-src 'self'`, `object-src 'none'`), `<meta name="referrer">`, `/public/_headers`, and `https://fonts.googleapis.com` allowlist in `src/App.tsx`. | **Verified** (`tests/security/phase11-security.test.tsx`, `dist/index.html`) |
| **Supply Chain Dependencies (`bun audit`)** | Known vulnerable npm dependencies | Audited `566` installed packages across workspace. | **Verified** (`0 vulnerabilities found`) |

---

## 2. Explicit Scope Boundaries & Unverified Controls

- **Live HTTP Edge Headers:** `/public/_headers` encodes production HTTP security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Strict-Transport-Security`, `Permissions-Policy`, `Content-Security-Policy`) for static/edge hosting; whether an upstream host serves `/public/_headers` depends on hosting provider configuration (**Partially verified** until redeployed to production Cloud Run / CDN).
- **Remote Network Audit:** `bun audit` ran locally against lockfile metadata; `npm audit --omit=dev --audit-level=high` is wired into `.github/workflows/ci.yml`.
