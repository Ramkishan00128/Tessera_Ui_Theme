# React Compatibility Report — Tessera UI

---

## 1. Supported React Versions

| Package Group | Peer Dependency Range | Verified Version | Notes |
| :--- | :--- | :--- | :--- |
| React UI Packages (`icons`, `hooks`, `core`, `primitives`, `motion`, `components`) | `react: ^19.0.0`, `react-dom: ^19.0.0` | `19.0.1` | Uses React 19 `ref`-as-prop directly on function components (`Button`, `Card`, `Input`, primitives) |
| Framework-Agnostic Packages (`utils`, `tokens`, `themes`, registry & CLI tooling) | *None* | Node `>=22.0.0` | Pure ESM TypeScript/JS modules; usable with any React/bundler version |

---

## 2. React 19 `ref`-as-Prop & TypeScript Declarations

- Components accept `ref?: Ref<...>` directly as a standard prop (React 19 semantics) rather than wrapping every leaf in legacy `React.forwardRef`.
- `@types/react` and `@types/react-dom` are declared at `^19.3.0` in development and emitted `.d.mts` declarations are tested with strict TypeScript (`strict: true`, `moduleResolution: "bundler"`).
- Projects still running React 18 should upgrade `react` and `react-dom` to `^19.0.0` before consuming the compiled npm packages; `npx tessera-ui migrate` audits consumer `package.json` files and flags React `18.x` ranges automatically.

---

## 3. Optional Peer Dependencies

| Optional Peer | Used By | Fallback When Not Installed |
| :--- | :--- | :--- |
| `motion` (`^12.0.0`) | `@tessera-ui/motion/framer`, `MorphingContainer` | `MorphingContainer` falls back smoothly to CSS transitions; `loadFramerMotion()` throws a clear error instructing `npm install motion`. |
| `gsap` (`^3.12.0`) | `@tessera-ui/motion/gsap` | `loadGsap()` throws a clear error instructing `npm install gsap`; never imported unless consumer explicitly imports `@tessera-ui/motion/gsap`. |
| `react-hook-form` (`^7.0.0`) | `@tessera-ui/components/rhf` (`RhfFormField`) | Strictly isolated to `./rhf`; all other components & `createZodResolver` work without `react-hook-form`. |
| `zod` (`^3.23.0 \|\| ^4.0.0`) | `createZodResolver` (optional helper) | Unused at runtime unless `createZodResolver` is called. |

Verified in `tests/acceptance/npm-tarballs.test.ts` (Case B: Vite + JavaScript project with none of `motion`, `gsap`, `react-hook-form`, or TypeScript builds cleanly).
