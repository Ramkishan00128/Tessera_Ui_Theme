# Design System Specification — Tessera UI

This specification defines Tessera UI's **Architectural Tactility** design language, three-tier token architecture (`@tessera-ui/tokens`), OKLCH color mathematics, typographic system, spatial density engine, and CSS/Tailwind theme delivery (`@tessera-ui/themes`).

---

## 1. Design Language Principles ("Architectural Tactility")

1. **Tactile Surfaces & Hairline Depth:** Instead of blurry heavy drop shadows, surfaces establish hierarchy through tonal shifts in OKLCH lightness, crisp `1px` borders (`--ts-border-default`), and subtle `1px` inset top specular highlights (`--ts-highlight-inset`) on elevated controls.
2. **Optical Contrast First:** Every foreground/background semantic pairing is validated at token build time against **WCAG 2.2 AA (>= 4.5:1 normal text, >= 3:1 UI/large text)** and **APCA (Lc >= 60 body, Lc >= 75 headings)**.
3. **Neutrality with Intent:** Default surfaces lean slightly cool-neutral or warm-stone depending on theme preset, allowing a single chromatic accent (`--ts-accent-solid`) and semantic status colors (`success`, `warning`, `danger`, `info`) to carry clear signal without visual noise.

---

## 2. Three-Tier Token Architecture (`@tessera-ui/tokens`)

Tokens follow the **W3C Design Tokens Community Group (DTCG)** format in `packages/tokens/src/` and compile into CSS custom properties prefixed with `--ts-`.

### Tier 1: Primitive Palette & Scales (Raw Values)
- **Color Scales (OKLCH):** 12-step perceptual ramps (`50` through `950`) generated via controlled lightness (`L`) and chroma (`C`) curves:
  - `neutral` (slate/zinc/stone variants per theme)
  - `accent` (default `architect-cobalt`: `oklch(0.56 0.21 258)`)
  - `emerald` (success), `amber` (warning), `crimson` (danger), `sky` (info)
- **Spacing Scale:** `4px` base unit (`0.25rem`) with half-step precision (`0.5` = `2px`, `1` = `4px`, `1.5` = `6px`, `2` = `8px`, ..., `16` = `64px`).
- **Radius Scale:** `--ts-radius-none` (`0`), `xs` (`4px`), `sm` (`6px`), `md` (`8px`), `lg` (`12px`), `xl` (`16px`), `full` (`9999px`).

### Tier 2: Semantic Tokens (Mode & Theme Aware)
These are the **only** color tokens components may reference directly:

| Category | Token Name | Role |
| :--- | :--- | :--- |
| **Backgrounds** | `--ts-bg-canvas` | Page/app root backdrop |
| | `--ts-bg-surface` | Default card, panel, input background |
| | `--ts-bg-elevated` | Popovers, dialogs, dropdowns, floating menus |
| | `--ts-bg-muted` | Subtle wells, table headers, skeleton base |
| | `--ts-bg-overlay` | Modal backdrop scrim (`oklch(0.12 0.01 260 / 0.55)`) |
| **Ink (Text)** | `--ts-ink-primary` | Primary headings & body copy |
| | `--ts-ink-secondary` | Descriptions, labels, metadata |
| | `--ts-ink-muted` | Placeholders, disabled captions |
| | `--ts-ink-on-accent` | Text placed directly on `--ts-accent-solid` |
| **Borders** | `--ts-border-subtle` | Hairline dividers, card edges |
| | `--ts-border-default` | Interactive input & button outlines |
| | `--ts-border-strong` | Hover / active border emphasis |
| | `--ts-focus-ring` | High-visibility keyboard focus indicator |
| **Intents** | `--ts-accent-solid` / `--ts-accent-hover` / `--ts-accent-soft` | Primary brand interactive states |
| | `--ts-danger-solid` / `--ts-danger-soft` / `--ts-danger-ink` | Destructive actions & error states |
| | `--ts-success-*`, `--ts-warning-*`, `--ts-info-*` | Feedback states |

### Tier 3: Component & Density Tokens
- `--ts-density-scale`: `0.85` (`compact`), `1` (`comfortable`, default), `1.15` (`spacious`).
- `--ts-control-height-sm` (`calc(1.75rem * var(--ts-density-scale))`), `-md` (`2.25rem * scale`), `-lg` (`2.75rem * scale`).
- `--ts-radius-control` (mapped from theme radius preset, e.g., `0.5rem` in `architect`, `0.25rem` in `editorial`, `0.75rem` in `soft`).

---

## 3. Typography System

- **Font Stacks (Customizable via Theme Studio):**
  - `--ts-font-sans`: `'Inter', 'Geist', ui-sans-serif, system-ui, sans-serif`
  - `--ts-font-display`: `'Plus Jakarta Sans', 'Inter', ui-sans-serif, sans-serif`
  - `--ts-font-mono`: `'JetBrains Mono', 'Geist Mono', ui-monospace, monospace`
- **Tabular Numerals:** Numeric badges, tables, KPIs, and timers enforce `font-variant-numeric: tabular-nums`.
- **Type Scale:** `xs` (`12px/16px`), `sm` (`14px/20px`), `base` (`15px/24px`), `lg` (`18px/28px`), `xl` (`20px/28px`), `2xl` (`24px/32px`), `3xl` (`30px/36px`), `4xl` (`36px/40px`) with tight negative tracking on display sizes (`-0.025em`).

---

## 4. Curated Theme Presets (`@tessera-ui/themes`)

1. **`architect` (Default):** Cool mineral slate neutrals, sharp `8px` radius, crisp hairline borders, cobalt OKLCH accent (`258°`).
2. **`editorial`:** Warm alabaster paper & charcoal ink, `4px` micro-radius, subtle serif/display pairing option, burnt terracotta accent (`32°`).
3. **`midnight`:** Deep obsidian surfaces (`oklch(0.14 0.015 265)`), luminous cyan-violet border highlights, engineered for dev tools & dashboards.
4. **`high-contrast`:** Pure monochrome contrast extremes (`>= 10:1` text contrast), thickened `2px` focus rings and explicit borders for low-vision accessibility.

---

## 5. Dual CSS Delivery (Tailwind v4 + Non-Tailwind CSS)

`@tessera-ui/tokens` generates two parallel CSS entry points:

### 5.1 Tailwind CSS v4 Integration (`@tessera-ui/themes/tailwind.css`)
Maps `--ts-*` custom properties into Tailwind's `@theme inline` block so consumers write idiomatic utilities like `bg-surface text-ink-primary border-border-default rounded-control`:

```css
@theme inline {
  --color-canvas: var(--ts-bg-canvas);
  --color-surface: var(--ts-bg-surface);
  --color-elevated: var(--ts-bg-elevated);
  --color-ink-primary: var(--ts-ink-primary);
  --color-ink-secondary: var(--ts-ink-secondary);
  --color-accent: var(--ts-accent-solid);
  --radius-control: var(--ts-radius-control);
}
```

### 5.2 Standalone CSS Integration (`@tessera-ui/components/styles.css`)
For teams **not using Tailwind CSS**, every component ships semantic `.ts-*` styles inside `@layer tessera.components` referencing `--ts-*` CSS variables directly:

```css
@layer tessera.components {
  .ts-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: var(--ts-control-height-md);
    border-radius: var(--ts-radius-control);
    background-color: var(--ts-accent-solid);
    color: var(--ts-ink-on-accent);
  }
}
```

Zero CSS-in-JS runtime is shipped in either mode.
