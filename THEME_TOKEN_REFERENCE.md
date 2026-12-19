# Theme Token Reference — Tessera UI

All tokens are emitted under the `--ts-*` namespace in `@tessera-ui/tokens` and `@tessera-ui/themes`.

## 1. Semantic Color Tokens (`SemanticTokenKey`)
| Category | Tokens | Light / Dark Purpose |
| :--- | :--- | :--- |
| Surfaces | `--ts-bg-canvas`, `--ts-bg-surface`, `--ts-bg-elevated`, `--ts-bg-muted`, `--ts-bg-glass`, `--ts-bg-overlay` | Page backdrop, cards, popovers, subtle panels, glass scrim, modal overlay |
| Ink | `--ts-ink-primary`, `--ts-ink-secondary`, `--ts-ink-muted`, `--ts-ink-on-accent` | Primary prose, helper copy, metadata captions, text on solid brand fill |
| Borders & Inputs | `--ts-border-subtle`, `--ts-border-default`, `--ts-border-strong`, `--ts-border-glass`, `--ts-input-bg`, `--ts-input-border`, `--ts-focus-ring` | Card dividers, input edges, active hover borders, keyboard focus outlines |
| Primary Brand | `--ts-accent-solid`, `--ts-accent-hover`, `--ts-accent-soft`, `--ts-accent-ink` | Primary CTAs, active tabs, soft badges, accented foreground copy |
| Secondary Brand | `--ts-secondary-solid`, `--ts-secondary-hover`, `--ts-secondary-soft`, `--ts-secondary-ink` | Secondary buttons, dual-tone highlights, secondary tags |
| Status | `--ts-danger-*`, `--ts-success-*`, `--ts-warning-*`, `--ts-info-*` (`solid`, `soft`, `ink`) | Alerts, validation messages, status pills |
| Data Visualization | `--ts-chart-1` through `--ts-chart-5` | Bound directly into `CHART_SERIES_COLORS` across Line, Bar, Area, Pie, Donut, and Sparkline charts |

## 2. Geometry, Layout & Typography Tokens
- **Radii**: `--ts-radius-none`, `--ts-radius-xs`, `--ts-radius-sm`, `--ts-radius-md`, `--ts-radius-lg`, `--ts-radius-xl`, `--ts-radius-2xl`, `--ts-radius-full`, plus theme aliases `--ts-radius-control`, `--ts-radius-surface`, `--ts-radius-badge`.
- **Borders**: `--ts-border-width-thin`, `--ts-border-width-medium`, `--ts-border-width-thick`, `--ts-border-width-control`, `--ts-border-width-surface`.
- **Layout**: `--ts-density-scale`, `--ts-spacing-scale`, `--ts-container-max-width`, `--ts-section-gap`, `--ts-layout-sidebar`, `--ts-layout-topbar`, `--ts-layout-gutter`.
- **Typography**: `--ts-font-display`, `--ts-font-sans`, `--ts-font-mono`, `--ts-font-weight-regular..bold`, `--ts-text-display-2xl`, `--ts-text-heading-1..4`, `--ts-text-body-sm..lg`, `--ts-leading-normal`, `--ts-leading-relaxed`, `--ts-dark-tracking-offset`.

## 3. Elevation & Motion Tokens
- **Shadows & Overlays**: `--ts-elevation-raised`, `--ts-elevation-overlay`, `--ts-shadow-intensity`, `--ts-shadow-blur`, `--ts-overlay-opacity`, `--ts-backdrop-blur`.
- **Motion**: `--ts-motion-duration-scale`, `--ts-motion-duration-fast`, `--ts-motion-duration-base`, `--ts-motion-duration-slow`, `--ts-motion-duration-deliberate`, `--ts-motion-ease-out`, `--ts-motion-ease-spring`.

## 4. Component-Level Override Tokens
Every target in `ComponentThemeTarget` (`button`, `input`, `card`, `dialog`, `dropdown`, `tooltip`, `navigation`, `table`, `dataGrid`, `chart`, `advanced`) maps:
- `--ts-comp-<target>-bg`
- `--ts-comp-<target>-fg`
- `--ts-comp-<target>-border`
- `--ts-comp-<target>-radius`
- `--ts-comp-<target>-shadow`
- `--ts-comp-<target>-px` / `--ts-comp-<target>-py`
- `--ts-comp-<target>-font-size` / `--ts-comp-<target>-font-weight`
- `--ts-comp-<target>-hover-bg`
- `--ts-comp-<target>-active-scale`
