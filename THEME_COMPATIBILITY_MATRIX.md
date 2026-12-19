# Theme Compatibility Matrix

## 1. Built-in Presets vs Color Modes
| Preset ID | Label | Default Mode | Light AA Contrast | Dark AA Contrast | Motion Profile |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `modern-light` | Modern Light | `light` | Pass | Pass | `normal` (`smooth`) |
| `modern-dark` | Modern Dark | `dark` | Pass | Pass | `subtle` (`smooth`) |
| `midnight` | Midnight | `dark` | Pass | Pass | `subtle` (`smooth`) |
| `aurora` | Aurora | `dark` | Pass | Pass | `expressive` (`spring`) |
| `obsidian` | Obsidian | `dark` | Pass | Pass | `subtle` (`subtle`) |
| `minimal` | Refined Minimal | `light` | Pass | Pass | `normal` (`smooth`) |
| `editorial` | Modern Editorial | `light` | Pass | Pass | `subtle` (`smooth`) |
| `glass` | Glassmorphism | `light` | Pass | Pass | `normal` (`smooth`) |
| `luxury` | Luxury Dark | `dark` | Pass | Pass | `subtle` (`cinematic`) |
| `neon` | Neon Cyber | `dark` | Pass | Pass | `expressive` (`expressive`) |
| `ocean` | Ocean | `light` | Pass | Pass | `normal` (`smooth`) |
| `forest` | Forest | `light` | Pass | Pass | `subtle` (`smooth`) |
| `sunset` | Sunset | `light` | Pass | Pass | `expressive` (`spring`) |
| `high-contrast` | High Contrast | `light` | Pass (>=10:1) | Pass (>=10:1) | `subtle` (`instant`, reduced) |

Legacy v1 IDs (`soft`, `futuristic`, `expressive`, plus `architect` alias) remain first-class exports in `THEME_PRESETS` and `ALL_BUILTIN_THEMES`.

## 2. Styling Modes & SSR Compatibility
| Environment | CSS Entrypoint | Runtime Behavior |
| :--- | :--- | :--- |
| Standalone CSS | `@tessera-ui/themes/all.css` + `@tessera-ui/components/styles.css` | Zero Tailwind dependency; `@layer tessera.components` applies all semantic + `--ts-comp-*` variables |
| Tailwind CSS v4 | `@tessera-ui/tokens/tailwind.css` + semantic utilities | `@theme inline` exposes Tailwind utilities referencing `--ts-*` CSS custom properties |
| Next.js / SSR | `getThemeInitScript()` + `<TesseraProvider>` | Pre-paint `data-theme` / `data-color-scheme` sync avoids FOUC before hydration |
| Nested Theme Scopes | `<ThemeScope componentOverrides={...}>` | Isolated subtree overrides without touching root `documentElement` styles |
