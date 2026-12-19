# Theme API Reference

## `@tessera-ui/tokens`
- **Color Conversion & Math**:
  - `parseAnyColor(input: string): OklchColor | null` (supports `oklch(...)`, `#hex`, `rgb(...)`, `hsl(...)`)
  - `formatColor(color: OklchColor, format: 'oklch' | 'hex' | 'rgb' | 'hsl'): string`
  - `formatHex`, `formatRgb`, `formatHsl`, `formatOklch`, `rgbToOklch`, `oklchToRgb`
  - `generateTonalScale(base: OklchColor): Record<50|100|...|950, string>`
  - `generateColorHarmonies(base: OklchColor): { complementary, analogous, triadic, splitComplementary }`
  - `suggestAccessibleColor(fg: OklchColor, bg: OklchColor, minRatio?: number): { color, formatted, ratio }`
  - `validateContrastPairs(tokens: SemanticTokenMap): ContrastAuditResult[]`

## `@tessera-ui/themes`
- **Presets & Registry**:
  - `THEME_PRESETS` (8 canonical presets), `STUDIO_THEME_PRESETS` (14 studio presets), `ALL_BUILTIN_THEMES`
  - `ThemeRegistry`, `defaultThemeRegistry`, `registerTheme`, `unregisterTheme`, `getRegisteredTheme`, `listRegisteredThemes`
- **Resolution & Generation**:
  - `resolveThemeInheritance(themeOrId, lookup?)`
  - `extendTheme(baseId, overrides)`
  - `createBrandTheme({ id, label, hue, chroma?, neutral?, base? })`
  - `generateCohesiveTheme({ primaryColor, secondaryColor?, direction?, mode?, targetContrast?, neutral? })`
  - `resolveSemanticTokens(theme, colorScheme)` & `resolveTokenValue(theme, tokenKey, colorScheme?)`
  - `resolveComponentOverrideVars(componentOverrides)`
- **Validation, Migration & Serialization**:
  - `THEME_SCHEMA_VERSION` (`'2.0.0'`), `ThemeDefinitionSchema`
  - `validateThemeDefinition(theme): ThemeValidationResult`
  - `migrateThemePayload(raw): { theme, migratedFrom? }`
  - `exportThemeJson`, `importThemeJson`, `importThemeJsonDetailed`
  - `serializeThemeToCss`, `exportThemeCssConfig`, `exportThemeTypeScript`, `serializeAllThemesCss`
- **DOM, SSR & Persistence**:
  - `applyThemeToDocument(themeOrId, colorSchemePreference)`
  - `getThemeInlineStyleVars(theme, colorScheme)`
  - `getThemeInitScript({ storageKey?, defaultTheme?, defaultColorScheme? })`
  - `LocalStorageThemeAdapter`, `MemoryThemeAdapter`, `ThemeStorageAdapter`
  - `createThemeHistory`, `pushThemeHistory`, `undoThemeHistory`, `redoThemeHistory`

## `@tessera-ui/core`
- `<TesseraProvider theme colorScheme density dir motionMode tokens componentOverrides>`
- `<ThemeScope ... />` (alias for scoped subtree overrides)
- `useTesseraConfig()`
