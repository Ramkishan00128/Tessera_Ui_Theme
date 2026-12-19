# Tessera UI — Phase 11 Walkthrough & Verification Summary

Phase 11 audited, hardened, optimized, and verified the Tessera UI monorepo across all 15 `@tessera-ui/*` packages, the documentation portal, the interactive playground, the CLI/installer engine, and the theme/motion runtimes without breaking public APIs.

---

# Security Summary

During Phase 11, proactive security hardening and automated adversarial test coverage were applied across four primary trust boundaries:

1. **Interactive JSX Sandbox Hardening (`src/docs/jsxSandbox.tsx`):**
   - Replaced property existence checks using `in` with strict `Object.hasOwn()` lookups across component registries, allowed HTML tags, and object literal attributes so prototype-chain members (`toString`, `constructor`, `prototype`, `__proto__`) cannot be referenced or instantiated.
   - Blocked all event handler props matching `/^on[a-z]/i` (including string-valued handlers) alongside `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `srcdoc`, and `srcDoc`.
   - Enforced numeric/hex HTML entity decoding (`decodeNumericHtmlEntities`) and dangerous URI scheme rejection (`javascript:`, `vbscript:`, `data:text/html`, `data:application/xhtml`, `data:image/svg+xml`) across **both** literal string attributes and braced JSX expressions (`href={"javascript:..."}`).
   - Added style-object value sanitization (`isSafeStyleScalar`) rejecting `url(`, `expression(`, `javascript:`, `vbscript:`, `-moz-binding`, `behavior:`, and `@import`.
   - Enforced deterministic parser DoS bounds (`MAX_SOURCE_LENGTH = 20_000`, `MAX_AST_DEPTH = 32`, `MAX_JSX_NODES = 250`).

2. **CLI & Installer Path / Symlink Confinement (`packages/installer`, `packages/cli`):**
   - Enforced `assertSafeFileConfinement()` across `initTesseraProject`, `planInstallation`, `executeInstallation`, `validateProjectInstallation`, `readLockfile`, `wireCssEntrypoint`, `runDoctorChecks`, and `runMigrations` before reading or writing `tessera.config.json`, `tessera.json`, `package.json`, `.tessera/lock.json`, or CSS entrypoints.
   - Updated `walkSourceFiles` in `packages/cli/src/migrate.ts` to skip symbolic links (`entry.isSymbolicLink()`) and assert project root confinement before any migration scan or write.

3. **Theme CSS & Persistent Storage Hardening (`packages/themes`):**
   - Added `assertSafeThemeSelectorId()` and strengthened `isSafeCssValue()` and custom property name/value validation to reject `{`, `}`, `;`, control characters, `vbscript:`, `data:text/html`, `-moz-binding`, `behavior:`, and `@import`.
   - Hardened `LocalStorageThemeAdapter.load()` with `stripUnsafeKeys()` and strict `activeThemeId` identifier validation so tampered storage payloads cannot pollute prototypes or inject malformed IDs.

4. **Web CSP, Referrer & External Font Governance (`vite.config.ts`, `apps/docs/vite.config.ts`, `index.html`, `apps/docs/index.html`, `public/_headers`, `src/App.tsx`):**
   - Added strict production-only Content-Security-Policy meta injection (`default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`), `strict-origin-when-cross-origin` referrer meta tags, `/public/_headers` reference security headers, `/public/health.json`, and `https://fonts.googleapis.com` origin validation for dynamically loaded theme fonts.

## PoC Verification

All hardening controls above were verified end-to-end by automated adversarial proof-of-concept tests in `tests/security/phase11-security.test.tsx` (passing cleanly inside `npm run test`):

- **JSX Sandbox Exploit Payloads Verified Blocked:**
  - Inline string/expression handlers: `<Button onClick="alert(1)">Click</Button>`, `<div onmouseover={"alert(1)"}>Hover</div>` -> `evaluateSafeJsx(...).ok === false`.
  - Obfuscated & braced URI schemes: `<Button href={"javascript:alert(1)"}>Bad</Button>`, `<a href="&#x6a;avascript:alert(1)">Bad</a>`, `<a href="vbscript:msgbox(1)">Bad</a>`, `<a href="data:image/svg+xml,<svg/>">Bad</a>` -> all rejected (`ok === false`).
  - Prototype & raw HTML payloads: `<toString>Bad</toString>`, `<div __proto__="polluted">Bad</div>`, `<Card style={{"__proto__": {"polluted": true}}}>X</Card>`, `<div srcDoc="<script>alert(1)</script>">X</div>` -> all rejected (`ok === false`).
  - Style CSS injections & parser DoS: `backgroundImage: "url(https://evil.example/a.png)"`, `width: "expression(alert(1))"`, `40`-deep nested `<div>` tree, and `21,000`-character payload -> all rejected (`ok === false`), while valid `<Card style={{"padding": "12px"}}><Button variant="solid">Safe Render</Button></Card>` renders cleanly.
- **Filesystem Symlink Escape Payloads Verified Blocked:**
  - Symlinked `src/evil.css` -> `wireCssEntrypoint` throws confinement error and outside secret file remains untouched.
  - Symlinked `tessera.config.json` -> `validateProjectInstallation` reports `UNSAFE_FILE_CONFINEMENT` (`ok: false`), `runDoctorChecks` returns `ok: false`, and `executeInstallation` aborts immediately before `esbuild` or filesystem writes.
  - Symlinked `src/escaped.tsx` -> `runMigrations` skips symlink without altering target outside project root.
- **Theme CSS Breakout & Storage Prototype Pollution Verified Blocked:**
  - CSS breakout payloads in `isSafeCssValue` and malicious `theme.id` in `serializeThemeToCss` throw `Unsafe theme selector ID` errors.
  - JSON payload containing `"versionsByThemeId": { "__proto__": ... }` and `"activeThemeId": "../bad"` loaded through `LocalStorageThemeAdapter.load()` resets `activeThemeId` safely to `'modern-light'` and omits own `__proto__` property.
- **Production CSP & Dependency Audit:**
  - Verified `dist/index.html` embeds `Content-Security-Policy` without `'unsafe-eval'`, `dist/_headers` and `dist/health.json` are emitted cleanly, and `bun audit` reports `0 vulnerabilities found (checked 566 packages)`.
