# Component Documentation Audit — Tessera UI

---

## 1. Audit Methodology

`tooling/generate-docs-data.mjs` inspects TypeScript sources directly using `@typescript-eslint/typescript-estree` (`parse()`), because workspace TypeScript `7.0.2` uses `@typescript/native-preview` rather than the legacy `ts.createProgram` JS compiler API.

The extractor:
1. Parses `package.json` `"exports"` maps and traces recursive `export ... from` chains across every workspace package using cycle-safe active stack guards and memoization (`resolvedCache`).
2. Extracts `interface *Props` / `type *Props` declarations, destructured component parameter defaults, JSDoc descriptions, and cross-package primitive prop inheritance (so wrapper components such as `Popover`, `Tooltip`, and `HoverCard` surface inherited `@tessera-ui/primitives` props).
3. Cross-references every item in `registry/index.json` + `registry/components|themes|blocks/<id>/latest.json`, flagging missing documentation fields in `documentation.missingFields`.

---

## 2. Per-Page Documentation Contract (`ComponentsDocsView.tsx`)

Every page across all **113** registry items displays:
- **Header & Status**: Component title, description, version, channel, RSC classification (`RSC-safe` vs `Client component`), motion tier, and transparent `Documentation Status: partial|incomplete` disclosure banner whenever gaps exist.
- **Interactive Preview or Non-Visual Context**:
  - **76** components render an interactive `PlaygroundEngine` split preview + editable JSX code panel.
  - **17** theme items render live light/dark OKLCH color token swatch cards via `getThemeInlineStyleVars()`.
  - Remaining non-visual utility/context entries clearly explain their exported hooks, CSS variables, or context APIs.
- **Coverage Audit Drawer**: Toggleable inside the Component Docs header to inspect empirical monorepo completeness (`20 complete / 92 partial / 1 incomplete`) at any time.
- **Installation & Import**: Toggleable `CLI (copy-source)` vs `NPM Package` install command tabs across `npm`, `pnpm`, `yarn`, and `bun`, plus exact subpath import snippet.
- **Usage Examples**: Interactive `TypeScript (.tsx)` / `JavaScript (.jsx)` code toggle with strip-types fallback for auto-derived examples.
- **AST-Extracted Props Table**: Prop name, required indicator, union/TS signature, extracted default value, and description.
- **Accessibility & Runtime Matrix**: ARIA notes, subpath list, motion tier/preset, Tailwind compatibility modes, and dependency links.

---

## 3. Known Partial Gaps (Honest Disclosure)

- **73** visual/utility items rely on AST-derived TypeScript/JSX examples because only **20** component manifests currently ship hand-written multi-example blocks in `registry/*/*/latest.json`.
- **17** `themes` items and **4** foundational runtime packages (`utils`, `hooks`, `primitives`, `tessera-styles`) intentionally omit `PlaygroundEngine` prop tables and instead render theme swatches or package API listings.
- **`form-context`** is audited as `incomplete` (`missingFields` includes component props and interactive preview) because it provides form-field context bindings (`useFormFieldContext`) consumed by form controls.
