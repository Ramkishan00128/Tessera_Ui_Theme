# @tessera-ui/themes

Curated OKLCH CSS-first theme presets, schema v2.0.0 extension/import/export engine, and zero-FOUC SSR initialization scripts for Tessera UI.

## Installation

```bash
npm install @tessera-ui/themes
```

## Exports

- `@tessera-ui/themes` — `createTheme`, `extendTheme`, `ALL_BUILTIN_THEMES`, `serializeThemeToCss`, `getThemeInitScript`
- `@tessera-ui/themes/all.css` — All 17 built-in theme presets in one stylesheet
- `@tessera-ui/themes/<preset>.css` — Individual theme preset CSS (`modern-light`, `modern-dark`, `midnight`, `aurora`, `obsidian`, `minimal`, `editorial`, `soft`, `futuristic`, `glass`, `luxury`, `expressive`, `neon`, `ocean`, `forest`, `sunset`, `high-contrast`)

## Usage

```tsx
import '@tessera-ui/themes/modern-light.css';
import { createTheme } from '@tessera-ui/themes';
```

## License

Apache-2.0
