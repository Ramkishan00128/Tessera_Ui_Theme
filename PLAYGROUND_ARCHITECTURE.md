# Playground Architecture — Tessera UI

---

## 1. Engine Overview (`src/docs/PlaygroundEngine.tsx`)

The interactive playground powers both the standalone **Playground** route and inline interactive previews inside **Component Documentation** (`initialViewMode="split"`). State resets cleanly per component via React keying (`key={props.componentId}`), avoiding imperative `useEffect` state synchronization cascades.

---

## 2. Features & Controls

| Capability | Implementation |
| :--- | :--- |
| **Component Switcher** | Optional searchable/grouped dropdown covering all **76** previewable registry items (`PREVIEW_REGISTRY`). |
| **Bi-Directional Prop Controls** | Right-hand inspector supports `select`, `boolean` toggle checkboxes, and `text` inputs. Updating any control updates both the live React component render and the generated JSX source snippet. |
| **Responsive Viewport Frame** | Toolbar toggles between `Desktop (100%)`, `Tablet (768px)`, and `Mobile (375px)` frames inside a scroll-safe stage with real container sizing. |
| **Scoped Theme & Color Scheme** | Integrates all **17** `@tessera-ui/themes` presets (`BUILTIN_THEME_LIST`) and an independent preview Light/Dark toggle wrapped in a nested `<TesseraProvider tokens={scopedVars}>` — allowing isolated theme previews without mutating the outer documentation chrome unless desired. |
| **Canvas Surface Switcher** | Switches stage background between `canvas`, `elevated`, and `dots` architectural grid pattern. |
| **Layout Modes & Reset** | `Split`, `Preview`, and `Code` view modes plus one-click `Reset` restoring default props, viewport, theme, and code source. |
| **Live Editable JSX Editor** | Left/bottom code panel renders syntax-highlighted JSX (`highlightJsxLine`) over an accessible `aria-label="Editable JSX playground source"` textarea and evaluates edits immediately via `evaluateSafeJsx()`. |
| **Error Resilience** | Syntax/allowlist errors display exact `line:column` diagnostics (`role="alert"`) and runtime React errors are caught cleanly by `PreviewErrorBoundary` without crashing the documentation page. |
