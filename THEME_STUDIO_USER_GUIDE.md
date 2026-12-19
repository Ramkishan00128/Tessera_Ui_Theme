# Theme Studio User Guide

Open the **Theme Studio** tab in the Tessera UI header to access all 10 visual customization studios alongside the Real-Time Component Playground.

## Workspace Bar
- **Unsaved Changes Badge**: Appears whenever active draft edits diverge from the saved baseline.
- **Light / Dark / System Toggle**: Switches the global active scheme and synchronizes `applyThemeToDocument` + `localStorage`.
- **Undo / Redo / Reset**: Steps backward/forward through up to 40 draft edits (`undoThemeHistory` / `redoThemeHistory`) or discards uncommitted changes.
- **Save Theme**: Saves custom themes in persistent storage (`tessera-theme-studio-v2`); editing a built-in preset automatically forks a custom editable child inheriting from that preset.
- **Show / Hide Playground**: Docks or collapses the live interactive component stage.

## 10 Customization Studios
1. **Theme Overview**: Inspect active semantic tokens, WCAG AA pass count, and switch between all 14 built-in presets.
2. **Color Studio**: Pick and edit semantic tokens (`accent-solid`, `secondary-solid`, surfaces, ink, status, `chart-1`..`5`) in OKLCH/HEX/RGB/HSL, apply 50–950 tonal scales or color harmonies, repair failing contrast with one click, or generate a full cohesive AA/AAA theme from a brand seed color.
3. **Typography Studio**: Configure Display/Body/Mono font pairings, weights, heading/body/line-height scales, letter spacing, and validated external font URLs.
4. **Layout Studio**: Adjust density (`compact` / `comfortable` / `spacious`), spacing multiplier, container max-width, and section rhythm.
5. **Shape Studio**: Configure control/surface radii, border weights, focus outline width, and glass backdrop blur.
6. **Shadow Studio**: Tune raised/overlay elevations, shadow intensity scale, and overlay scrim opacity.
7. **Motion Studio**: Configure motion intensity (`none`, `subtle`, `normal`, `expressive`), preset curves, spring stiffness/damping, per-component presets, and reduced-motion behavior, then test on the Live Motion Stage.
8. **Component Styling**: Customize individual component targets (`button`, `input`, `card`, `dialog`, `dropdown`, `tooltip`, `navigation`, `table`, `dataGrid`, `chart`, `advanced`) via isolated `--ts-comp-*` preview scopes.
9. **Theme Library**: Create inherited custom themes, search/filter/favorite, duplicate, rename, delete custom themes, and create/restore named version snapshots.
10. **Import and Export**: Copy or download JSON v2, CSS Variables, Full CSS Config, or TypeScript definitions; paste or upload JSON files with automatic v1->v2 migration.

## Real-Time Component Playground
Switch between **Desktop**, **Tablet (768px)**, and **Mobile (390px)** viewports, override preview Light/Dark mode independently of the Studio chrome, toggle **Inspect** metadata, and interact with real buttons, forms, dialogs, menus, tooltips, tables, and charts across Actions & Forms, Surfaces & Overlays, and Data & Charts tabs.
