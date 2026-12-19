# Playground Security Report — Tessera UI

**Target Module:** `src/docs/jsxSandbox.tsx`, `src/docs/PlaygroundEngine.tsx`, `src/App.tsx`

---

## 1. Zero-`eval` Declarative AST JSX Sandbox Architecture

Tessera UI's live interactive JSX playground parses edited code using a deterministic, zero-`eval`, zero-`new Function` recursive-descent JSX parser (`evaluateSafeJsx`) and renders only allowlisted React components and safe primitives wrapped in `PreviewErrorBoundary`.

---

## 2. Phase 11 Hardening Controls (**Verified**)

| Threat Vector | Vulnerability Closed | Concrete Enforcement in `src/docs/jsxSandbox.tsx` |
| :--- | :--- | :--- |
| **Inline Event Handlers** | String or expression event attributes (`onClick="alert(1)"`, `onmouseover={...}`) | Any attribute matching `/^on[a-z]/i` is explicitly rejected with a structured sandbox error. |
| **Obfuscated URI Execution** | `javascript:`, `vbscript:`, `data:text/html`, `data:application/xhtml`, `data:image/svg+xml` hidden via hex/decimal HTML entities or braced string expressions (`href={"javascript:..."}`, `href="&#x6a;avascript:..."`) | `URL_ATTRS` (`href`, `src`, `action`, `formAction`, `xlinkHref`, `poster`, `cite`) runs `decodeNumericHtmlEntities()` + `isUnsafeUri()` on **both** literal strings and `{...}` braced expressions. |
| **Prototype Chain Traversal** | `<toString>`, `<constructor>`, `__proto__` attributes, or `{"__proto__": ...}` in style object expressions | Replaced `key in obj` with `Object.hasOwn()` on `SANDBOX_COMPONENTS`, `ALLOWED_HTML_TAGS`, and `assertSafePropKey` (blocking `__proto__`, `constructor`, `prototype`, and any `Object.prototype` property). |
| **Raw HTML / Frame Injection** | `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `srcdoc`, `srcDoc` | Blocked unconditionally in `BLOCKED_PROPS`. |
| **CSS Injection via `style`** | `url(...)`, `expression(...)`, `javascript:`, `vbscript:`, `-moz-binding`, `behavior:`, `@import` inside inline `style={{...}}` props | Validated via `isSafeStyleScalar()` for every string value inside `style` objects. |
| **Parser Resource Exhaustion** | Deeply nested trees or oversized payloads locking UI thread | Enforced `MAX_SOURCE_LENGTH = 20_000`, `MAX_AST_DEPTH = 32`, and `MAX_JSX_NODES = 250` with explicit line/column error reporting. |

---

## 3. Regression & Proof-of-Concept Tests

All 6 negative exploit categories + benign multi-component JSX rendering pass in `tests/security/phase11-security.test.tsx` (`it('blocks unsafe JSX sandbox event handlers, URIs, CSS injection, prototype keys, and DoS depths')`).
