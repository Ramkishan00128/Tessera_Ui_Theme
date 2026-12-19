# Tessera UI — Design System Guide

Tessera UI separates **design tokens** (`@tessera-ui/tokens`), **theme presets & composition** (`@tessera-ui/themes`), **runtime theme scoping** (`@tessera-ui/core`), and **token-pure components** (`@tessera-ui/components`) so applications can restyle globally or inside nested subtrees without hardcoded colors.

---

## 1. Visual Directions (7 Cohesive Directions + High Contrast)

| Preset ID | Direction | Default Scheme | Signature Geometry & Type |
| :--- | :--- | :--- | :--- |
| `minimal` | Refined Minimal | Light | Cool slate neutrals, `1px` crisp borders, `Plus Jakarta Sans` + `DM Sans` |
| `editorial` | Modern Editorial | Light | Warm paper canvas, `Fraunces` display serif, sharp `xs`/`sm` corners, flat surfaces |
| `soft` | Soft Dimensional | Light | Cushioned tonal indigo surfaces, `lg`/`xl` radii, diffused `shadow-sm` elevation |
| `futuristic` | Futuristic | Dark | Precision obsidian-graphite, `Outfit` display geometry, compact density, cyan focus |
| `glass` | Glass-Inspired | Light | `16px` backdrop blur, translucent `bg-glass` layers, specular rim highlights |
| `luxury` | Luxury | Dark | Deep bronze-charcoal & champagne ink, `Fraunces` serif display, spacious cadence |
| `expressive` | Bold Expressive | Light | `2px` structural borders, high-chroma coral-magenta accents, `Outfit` display |
| `high-contrast` | Accessibility High-Contrast | Light | Pure luminance separation (`>= 10:1`), `2px` borders, explicit high-visibility focus |

---

## 2. CSS Architecture & Zero-Hardcoded-Color Guarantee

Every component in `@tessera-ui/components` styles itself strictly through `--ts-*` custom properties:

1. **Token Layer (`@tessera-ui/tokens/css`)**: Defines `:root` light defaults, `:root[data-color-scheme="dark"], .dark` overrides, and `[data-density="compact|comfortable|spacious"]`.
2. **Preset Layer (`@tessera-ui/themes/all.css`)**: Scopes every direction via `[data-theme="<id>"]` selectors, plus `@media (prefers-reduced-motion: reduce)` and `@media (forced-colors: active)`.
3. **Tailwind v4 Bridge (`@tessera-ui/tokens/tailwind`)**: Maps `--ts-*` to `@theme inline` color, radius, and font utilities (`bg-canvas`, `bg-surface`, `text-ink-primary`, etc.), paired with `@custom-variant dark (&:where(.dark, .dark *));`.
4. **Component Layer (`@tessera-ui/components/styles.css`)**: Wrapped in `@layer tessera.components` with zero literal hex/rgb/hsl/oklch values.

---

## 3. Theme Engine API (`@tessera-ui/themes` & `@tessera-ui/core`)

### Global Theme Switching & System Preference

```tsx
import { TesseraProvider } from '@tessera-ui/core';
import { applyThemeToDocument } from '@tessera-ui/themes';

applyThemeToDocument('editorial', 'system');

<TesseraProvider theme="editorial" colorScheme="system" density="comfortable">
  {children}
</TesseraProvider>;
```

### Nested `<ThemeScope>` Overrides

`<ThemeScope>` isolates a different preset, color scheme (`light` / `dark`), text direction (`ltr` / `rtl`), or arbitrary `--ts-*` token overrides inside a subtree without affecting parent or sibling components:

```tsx
<TesseraProvider theme="minimal" colorScheme="light">
  <ThemeScope
    theme="luxury"
    colorScheme="dark"
    tokens={{ '--ts-accent-solid': 'oklch(0.72 0.12 82)' }}
  >
    <Card>Isolated Luxury Dark Panel</Card>
  </ThemeScope>
</TesseraProvider>
```

### Custom Brand Themes, Extending, Exporting & Importing

```ts
import {
  createBrandTheme,
  exportThemeJson,
  extendTheme,
  importThemeJson,
  serializeThemeToCss,
} from '@tessera-ui/themes';

const acme = createBrandTheme({
  id: 'acme',
  label: 'Acme Cobalt',
  hue: 245,
  chroma: 0.21,
  neutral: 'obsidian',
  base: 'soft',
});

const tuned = extendTheme(acme, { config: { borderWidth: '2px' } });
const json = exportThemeJson(tuned);
const restored = importThemeJson(json); // Zod schema validated
const css = serializeThemeToCss(restored);
```

---

## 4. Typographic Scale Components (`@tessera-ui/components`)

- `<Heading level={1..6} display size="2xl|xl|lg|md|sm" />`: Semantic headings using fluid `clamp()` display sizes when `display` is enabled, with `text-wrap: balance`.
- `<Text role="display|heading|body|label|caption|code|numeric" tone="..." />`: Unified polymorphic, React Server Component–safe text primitive.
- `<Code block />`: Monospace token-tinted inline or block code.
- `<Numeric />`: Forces `font-variant-numeric: tabular-nums` for aligned metrics, pricing, and contrast readouts.

---

## 5. Accessibility & Contrast Verification

Every built-in direction (`minimal` through `expressive` and `high-contrast`) is verified against WCAG 2.2 AA (`>= 4.5:1`) in both light and dark modes via `validateContrastPairs(resolveSemanticTokens(preset, scheme))`. High-contrast mode enforces pure black/white luminance separation, explicit `2px` focus rings, and full compatibility with `@media (forced-colors: active)`.
