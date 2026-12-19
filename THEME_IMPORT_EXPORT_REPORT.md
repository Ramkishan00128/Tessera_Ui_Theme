# Theme Import & Export Report

## 1. Supported Export Formats
The Theme Studio **Import and Export** workspace and `@tessera-ui/themes` API emit four structured formats:
1. **Theme JSON v2 (`exportThemeJson`)**: Canonical wrapped payload (`$schema`, `version: "2.0.0"`, `theme`). Suitable for team sharing, CLI (`tessera theme`), and lossless round-tripping.
2. **Scoped CSS Variables (`serializeThemeToCss`)**: `[data-theme="<id>"]` light & dark selector blocks including typography, layout, motion, chart palette, and `--ts-comp-*` overrides.
3. **Full CSS Config (`exportThemeCssConfig`)**: Drop-in `:root` + `.dark` CSS custom property configuration with density scale and full resolved variables.
4. **TypeScript Module (`exportThemeTypeScript`)**: Typed `ThemeDefinition` export ready for direct import into `apps/*` or custom design system packages.

## 2. Schema Validation, Sanitization & Migration
`importThemeJson` and `importThemeJsonDetailed` enforce:
- **Prototype Pollution Guard**: `stripUnsafeKeys` strips `__proto__`, `constructor`, and `prototype` recursively before validation.
- **Strict Zod Schema (`ThemeDefinitionSchema`)**: Validates IDs (`^[a-zA-Z0-9_-]+$`), numeric bounds (`spacingScale`, `displayScale`, `stiffness`, `damping`, `overlayOpacity`), and component override target keys (`z.partialRecord`).
- **CSS Injection Guard (`isSafeCssValue`)**: Rejects `javascript:`, `expression(`, `<script`, and `url(`.
- **External Font Allowlist (`isSafeExternalFontUrl`)**: Restricts `typography.externalFontUrl` strictly to HTTPS URLs from `fonts.googleapis.com`, `fonts.bunny.net`, and `use.typekit.net`.
- **v1-to-v2 Migration (`migrateThemePayload`)**: Accepts both wrapped `{ version, theme }` payloads and flat v1 `ThemeDefinition` objects without `version` (or `1.*`), upgrades `version` to `'2.0.0'`, and surfaces migration status + WCAG contrast warnings inside the UI.
