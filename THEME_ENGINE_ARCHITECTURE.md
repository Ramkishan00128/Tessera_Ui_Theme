# Theme Engine Architecture (`@tessera-ui/themes` v2.0.0)

## 1. Layered Architecture

```
@tessera-ui/tokens (OKLCH math, HEX/RGB/HSL conversion, tonal scales, WCAG contrast)
        │
        ▼
@tessera-ui/themes (v2 schema, inheritance, 14 built-in presets, registry, generator, I/O)
        │
        ├──► @tessera-ui/core (`TesseraProvider` / `ThemeScope` CSS variable + `componentOverrides` emitter)
        ├──► @tessera-ui/motion (`TesseraMotionProvider` synced with `theme.motion`)
        └──► @tessera-ui/components (`--ts-*` semantic tokens + `--ts-comp-<target>-*` hooks)
```

## 2. Theme Definition Model (`ThemeDefinition`)
Every theme conforms to `ThemeDefinitionSchema`:
- **Metadata**: `id`, `version` (`'2.0.0'`), `label`, `direction`, `description`, `author`, `tags`, `favorite`, `builtIn`, `inheritsFrom`, `createdAt`, `updatedAt`, `defaultColorScheme`.
- **Core Config**: `radiusControl`, `radiusSurface`, `borderWidth`, `elevationRaised`, `elevationOverlay`, `backdropBlur`, `fontDisplay`, `fontSans`, `density` (`compact | comfortable | spacious`).
- **Semantic Overrides**: `lightOverrides` and `darkOverrides` overriding any key of `SemanticTokenMap`.
- **Domain Extensions**:
  - `typography`: font families, display/heading/body/line-height multipliers, letter-spacing offset, font weights, validated `externalFontUrl`.
  - `layoutShape`: `radiusBadge`, `outlineWidth`, `shadowIntensity`, `shadowBlur`, `overlayOpacity`, `spacingScale`, `containerMaxWidth`, `sectionGap`.
  - `motion`: `intensity`, `preset`, `durationScale`, `durationBase`, `easing`, `stiffness`, `damping`, `hoverIntensity`, `pressScale`, `entranceBehavior`, `exitBehavior`, `scrollAnimations`, `reducedMotion`, per-component `componentPresets`.
  - `chartPalette`: 5-tuple `[chart-1, chart-2, chart-3, chart-4, chart-5]`.
  - `componentOverrides`: per-target token overrides across 11 component targets (`button`, `input`, `card`, `dialog`, `dropdown`, `tooltip`, `navigation`, `table`, `dataGrid`, `chart`, `advanced`).

## 3. Resolution Order
1. Start from base semantic defaults (`LIGHT_SEMANTIC_TOKENS` or `DARK_SEMANTIC_TOKENS`).
2. Resolve `inheritsFrom` ancestor chain via `resolveThemeInheritance` (with cycle detection via visited `Set`).
3. Merge `lightOverrides` or `darkOverrides`, then map `chartPalette` onto `--ts-chart-1`..`--ts-chart-5`.
4. Emit typography, layout/shape, motion duration variables, `componentOverrides` (`--ts-comp-<target>-*`), and `customVars`.
5. Local `<ThemeScope>` instances layer scoped `tokens` and `componentOverrides` on top of inherited ancestor variables without mutating global root `:root` properties.

## 4. Storage & Undo/Redo Pipeline
- `ThemeStorageAdapter` defines `load()`, `save()`, and `clear()`.
- `LocalStorageThemeAdapter` persists active theme, color scheme, custom themes, favorites, and version snapshots under `tessera-theme-studio-v2` and keeps the anti-FOUC `tessera-theme` key synchronized.
- `MemoryThemeAdapter` backs SSR and isolated test environments.
- History helpers (`createThemeHistory`, `pushThemeHistory`, `undoThemeHistory`, `redoThemeHistory`) maintain bounded undo/redo stacks (`maxDepth = 40`).
