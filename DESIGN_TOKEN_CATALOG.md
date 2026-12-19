# Tessera UI — Design Token Catalog

All visual foundations in `@tessera-ui/tokens` are expressed in perceptual **OKLCH** color space and exported as:

- CSS custom properties (`@tessera-ui/tokens/css`)
- Tailwind CSS v4 `@theme inline` bindings (`@tessera-ui/tokens/tailwind`)
- W3C Design Tokens Community Group (DTCG) JSON (`@tessera-ui/tokens/dtcg`)

---

## 1. Color Foundations (Semantic & Neutral Ramps)

### Neutral Palettes (`NEUTRAL_PALETTES`)

| Palette ID | Hue (`h`) | Base Chroma (`c`) | Visual Character |
| :--- | :--- | :--- | :--- |
| `slate` | `255` | `0.012` | Cool architectural slate |
| `stone` | `72` | `0.008` | Warm editorial paper |
| `zinc` | `250` | `0.004` | Neutral studio monochrome |
| `obsidian` | `268` | `0.018` | Deep indigo-obsidian |
| `graphite` | `215` | `0.010` | Precision metallic cool gray |

### Semantic Color Tokens (32 Tokens across Light & Dark)

| Category | CSS Variables (`--ts-*`) | Purpose |
| :--- | :--- | :--- |
| Surfaces | `bg-canvas`, `bg-surface`, `bg-elevated`, `bg-muted`, `bg-glass`, `bg-overlay` | Layered surface hierarchy |
| Ink | `ink-primary`, `ink-secondary`, `ink-muted`, `ink-on-accent` | Foreground typography & interactive text |
| Borders | `border-subtle`, `border-default`, `border-strong`, `border-glass` | Hairlines, inputs, glass specular rims |
| Focus | `focus-ring` | High-visibility WCAG 2.2 keyboard focus indicator |
| Accent | `accent-solid`, `accent-hover`, `accent-soft`, `accent-ink` | Primary brand actions and soft tint surfaces |
| Danger | `danger-solid`, `danger-soft`, `danger-ink` | Destructive actions & validation errors |
| Success | `success-solid`, `success-soft`, `success-ink` | Positive completion & AA pass indicators |
| Warning | `warning-solid`, `warning-soft`, `warning-ink` | Cautionary banners & threshold alerts |
| Info | `info-solid`, `info-soft`, `info-ink` | Neutral telemetry & contextual hints |
| Specular | `highlight-inset` | Subtle top-edge highlight inside raised controls & glass |

---

## 2. Typography, Weights, Sizes, Line Heights & Tracking

| Foundation | Token Keys (`--ts-*`) | Values |
| :--- | :--- | :--- |
| Font Families | `font-display`, `font-sans`, `font-serif`, `font-mono` | `'Plus Jakarta Sans'`, `'DM Sans'`, `'Fraunces'`, `'JetBrains Mono'` |
| Font Weights | `font-weight-regular`, `font-weight-medium`, `font-weight-semibold`, `font-weight-bold` | `400`, `500`, `600`, `700` |
| Fluid Display Sizes | `text-display-2xl`, `text-display-xl`, `text-display-lg` | `clamp(2.5rem, 4.5vw, 4rem)`, `clamp(2rem, 3.5vw, 3rem)`, `clamp(1.625rem, 2.5vw, 2.25rem)` |
| Headings | `text-heading-1` .. `text-heading-4` | `1.75rem`, `1.375rem`, `1.125rem`, `1rem` |
| Body & UI Copy | `text-body-lg`, `text-body-md`, `text-body-sm` | `1.0625rem`, `0.9375rem`, `0.875rem` |
| Labels, Captions, Code, Numeric | `text-label-md`, `text-label-sm`, `text-caption`, `text-code`, `text-numeric` | `0.875rem`, `0.8125rem`, `0.75rem`, `0.84375rem`, `0.9375rem` |
| Line Heights | `leading-none`, `leading-tight`, `leading-snug`, `leading-normal`, `leading-relaxed`, `leading-loose` | `1`, `1.15`, `1.3`, `1.55`, `1.68`, `1.8` |
| Letter Spacing | `tracking-tighter`, `tracking-tight`, `tracking-normal`, `tracking-wide`, `tracking-wider` | `-0.035em`, `-0.02em`, `0em`, `0.015em`, `0.04em` |
| Dark-Mode Optical Offset | `dark-tracking-offset` | `0em` (light) / `0.008em` (dark) |

---

## 3. Spacing (`--ts-space-*`)

`0` (`0px`), `0_5` (`0.125rem`), `1` (`0.25rem`), `1_5` (`0.375rem`), `2` (`0.5rem`), `2_5` (`0.625rem`), `3` (`0.75rem`), `4` (`1rem`), `5` (`1.25rem`), `6` (`1.5rem`), `8` (`2rem`), `10` (`2.5rem`), `12` (`3rem`), `16` (`4rem`), `20` (`5rem`), `24` (`6rem`), `32` (`8rem`).

---

## 4. Border Radius & Borders

- **Radius Scale (`--ts-radius-*`):** `none` (`0px`), `xs` (`0.25rem`), `sm` (`0.375rem`), `md` (`0.5rem`), `lg` (`0.75rem`), `xl` (`1rem`), `2xl` (`1.375rem`), `full` (`9999px`).
- **Borders:** `--ts-border-width-thin` (`1px`), `--ts-border-width-medium` (`2px`), `--ts-border-width-control`, `--ts-border-width-surface`.

---

## 5. Shadows, Elevation & Z-Index

- **Shadows:** `--ts-shadow-none`, `--ts-shadow-xs`, `--ts-shadow-sm`, `--ts-shadow-md`, `--ts-shadow-lg`, `--ts-shadow-xl`.
- **Elevation Aliases:** `--ts-elevation-flat`, `--ts-elevation-raised`, `--ts-elevation-overlay`, `--ts-elevation-modal`, `--ts-backdrop-blur`.
- **Z-Index Scale:** `z-base` (`0`), `z-sticky` (`100`), `z-dropdown` (`200`), `z-overlay` (`300`), `z-modal` (`400`), `z-popover` (`500`), `z-toast` (`600`), `z-tooltip` (`700`).

---

## 6. Breakpoints, Motion, Focus Rings & Component Dimensions

- **Breakpoints:** `xs` (`480px`), `sm` (`640px`), `md` (`768px`), `lg` (`1024px`), `xl` (`1280px`), `2xl` (`1440px`).
- **Motion Durations:** `instant` (`0ms`), `fast` (`120ms`), `base` (`200ms`), `slow` (`320ms`), `deliberate` (`480ms`) — automatically clamped to `0ms` inside `@media (prefers-reduced-motion: reduce)`.
- **Easings:** `--ts-ease-standard`, `--ts-ease-out-expo`, `--ts-ease-in-out`, `--ts-ease-spring-snappy`, `--ts-ease-spring-gentle`.
- **Focus Rings:** `--ts-focus-ring-width` (`2px`), `--ts-focus-ring-offset` (`2px`), `--ts-focus-ring-shadow`.
- **Component Dimensions:** `--ts-density-scale` (`0.85` compact / `1` comfortable / `1.15` spacious), `--ts-radius-control`, `--ts-radius-surface`, `--ts-radius-badge`, `--ts-control-height-xs..xl`, `--ts-icon-size-sm..lg`, `--ts-container-max-width` (`75rem`), `--ts-sidebar-width` (`17rem`).
