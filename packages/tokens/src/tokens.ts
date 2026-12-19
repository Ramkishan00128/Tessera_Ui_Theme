import { contrastRatio, formatOklch, parseAnyColor, suggestAccessibleColor } from './oklch.ts';

export type SemanticTokenKey =
  | 'bg-canvas'
  | 'bg-surface'
  | 'bg-elevated'
  | 'bg-muted'
  | 'bg-glass'
  | 'bg-overlay'
  | 'ink-primary'
  | 'ink-secondary'
  | 'ink-muted'
  | 'ink-on-accent'
  | 'border-subtle'
  | 'border-default'
  | 'border-strong'
  | 'border-glass'
  | 'input-bg'
  | 'input-border'
  | 'focus-ring'
  | 'accent-solid'
  | 'accent-hover'
  | 'accent-soft'
  | 'accent-ink'
  | 'secondary-solid'
  | 'secondary-hover'
  | 'secondary-soft'
  | 'secondary-ink'
  | 'danger-solid'
  | 'danger-soft'
  | 'danger-ink'
  | 'success-solid'
  | 'success-soft'
  | 'success-ink'
  | 'warning-solid'
  | 'warning-soft'
  | 'warning-ink'
  | 'info-solid'
  | 'info-soft'
  | 'info-ink'
  | 'chart-1'
  | 'chart-2'
  | 'chart-3'
  | 'chart-4'
  | 'chart-5'
  | 'highlight-inset';

export type SemanticTokenMap = Record<SemanticTokenKey, string>;

export type NeutralPaletteId = 'slate' | 'stone' | 'zinc' | 'obsidian' | 'graphite';

export const NEUTRAL_PALETTES: Record<NeutralPaletteId, { hue: number; chroma: number }> = {
  slate: { hue: 255, chroma: 0.012 },
  stone: { hue: 72, chroma: 0.008 },
  zinc: { hue: 250, chroma: 0.004 },
  obsidian: { hue: 268, chroma: 0.018 },
  graphite: { hue: 215, chroma: 0.01 },
};

export const FONT_FAMILY_TOKENS = {
  'font-display': "'Plus Jakarta Sans', 'Outfit', ui-sans-serif, system-ui, sans-serif",
  'font-sans': "'DM Sans', 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
  'font-serif': "'Fraunces', 'Georgia', ui-serif, serif",
  'font-mono': "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
} as const;

export const FONT_WEIGHT_TOKENS = {
  'font-weight-regular': '400',
  'font-weight-medium': '500',
  'font-weight-semibold': '600',
  'font-weight-bold': '700',
} as const;

export const FONT_SIZE_TOKENS = {
  'text-display-2xl': 'clamp(2.5rem, 4.5vw, 4rem)',
  'text-display-xl': 'clamp(2rem, 3.5vw, 3rem)',
  'text-display-lg': 'clamp(1.625rem, 2.5vw, 2.25rem)',
  'text-heading-1': '1.75rem',
  'text-heading-2': '1.375rem',
  'text-heading-3': '1.125rem',
  'text-heading-4': '1rem',
  'text-body-lg': '1.0625rem',
  'text-body-md': '0.9375rem',
  'text-body-sm': '0.875rem',
  'text-label-md': '0.875rem',
  'text-label-sm': '0.8125rem',
  'text-caption': '0.75rem',
  'text-code': '0.84375rem',
  'text-numeric': '0.9375rem',
} as const;

export const LINE_HEIGHT_TOKENS = {
  'leading-none': '1',
  'leading-tight': '1.15',
  'leading-snug': '1.3',
  'leading-normal': '1.55',
  'leading-relaxed': '1.68',
  'leading-loose': '1.8',
} as const;

export const LETTER_SPACING_TOKENS = {
  'tracking-tighter': '-0.035em',
  'tracking-tight': '-0.02em',
  'tracking-normal': '0em',
  'tracking-wide': '0.015em',
  'tracking-wider': '0.04em',
} as const;

export const SPACING_TOKENS = {
  '0': '0px',
  '0_5': '0.125rem',
  '1': '0.25rem',
  '1_5': '0.375rem',
  '2': '0.5rem',
  '2_5': '0.625rem',
  '3': '0.75rem',
  '4': '1rem',
  '5': '1.25rem',
  '6': '1.5rem',
  '8': '2rem',
  '10': '2.5rem',
  '12': '3rem',
  '16': '4rem',
  '20': '5rem',
  '24': '6rem',
  '32': '8rem',
} as const;

export const LAYOUT_SPACING_TOKENS = {
  'spacing-scale': '1',
  'layout-gap': 'calc(1.5rem * var(--ts-spacing-scale, 1))',
  'section-gap': 'calc(3rem * var(--ts-spacing-scale, 1))',
  'container-gap': 'calc(1.5rem * var(--ts-spacing-scale, 1))',
} as const;

export const RADIUS_TOKENS = {
  none: '0px',
  xs: '0.25rem',
  sm: '0.375rem',
  md: '0.5rem',
  lg: '0.75rem',
  xl: '1rem',
  '2xl': '1.375rem',
  full: '9999px',
} as const;

export const BORDER_TOKENS = {
  'border-width-thin': '1px',
  'border-width-medium': '2px',
  'border-width-control': 'var(--ts-border-width-thin)',
  'border-width-surface': 'var(--ts-border-width-thin)',
  'outline-width': '2px',
} as const;

export const SHADOW_TOKENS = {
  'shadow-none': 'none',
  'shadow-xs': '0 1px 2px oklch(0.15 0.01 260 / 0.05)',
  'shadow-sm': '0 1px 3px oklch(0.15 0.01 260 / 0.07), 0 1px 2px oklch(0.15 0.01 260 / 0.04)',
  'shadow-md':
    '0 6px 16px -4px oklch(0.15 0.01 260 / 0.09), 0 2px 6px -2px oklch(0.15 0.01 260 / 0.05)',
  'shadow-lg':
    '0 16px 36px -8px oklch(0.15 0.01 260 / 0.14), 0 4px 12px -4px oklch(0.15 0.01 260 / 0.06)',
  'shadow-xl': '0 24px 48px -12px oklch(0.15 0.01 260 / 0.18)',
} as const;

export const ELEVATION_TOKENS = {
  'elevation-flat': 'var(--ts-shadow-none)',
  'elevation-raised': 'var(--ts-shadow-xs)',
  'elevation-overlay': 'var(--ts-shadow-md)',
  'elevation-modal': 'var(--ts-shadow-lg)',
  'shadow-intensity': '1',
  'shadow-blur': '1',
  'overlay-opacity': '0.56',
  'backdrop-blur': '0px',
} as const;

export const Z_INDEX_TOKENS = {
  'z-base': '0',
  'z-sticky': '100',
  'z-dropdown': '200',
  'z-overlay': '300',
  'z-modal': '400',
  'z-popover': '500',
  'z-toast': '600',
  'z-tooltip': '700',
} as const;

export const BREAKPOINT_TOKENS = {
  'breakpoint-xs': '480px',
  'breakpoint-sm': '640px',
  'breakpoint-md': '768px',
  'breakpoint-lg': '1024px',
  'breakpoint-xl': '1280px',
  'breakpoint-2xl': '1440px',
} as const;

export const MOTION_TOKENS = {
  'motion-duration-instant': '0ms',
  'motion-duration-fast': '120ms',
  'motion-duration-base': '200ms',
  'motion-duration-slow': '320ms',
  'motion-duration-deliberate': '480ms',
  'motion-duration-scale': '1',
  'ease-standard': 'cubic-bezier(0.2, 0, 0, 1)',
  'ease-out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
  'ease-in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
  'ease-spring-snappy': 'linear(0, 0.25, 0.72, 1.03, 1.02, 0.998, 1)',
  'ease-spring-gentle': 'linear(0, 0.16, 0.56, 0.91, 1.015, 1.008, 1)',
} as const;

export const FOCUS_RING_TOKENS = {
  'focus-ring-width': '2px',
  'focus-ring-offset': '2px',
  'focus-ring-shadow':
    '0 0 0 var(--ts-focus-ring-offset) var(--ts-bg-surface), 0 0 0 calc(var(--ts-focus-ring-offset) + var(--ts-focus-ring-width)) var(--ts-focus-ring)',
} as const;

export const COMPONENT_DIMENSION_TOKENS = {
  'density-scale': '1',
  'radius-control': 'var(--ts-radius-md)',
  'radius-surface': 'var(--ts-radius-lg)',
  'radius-badge': 'var(--ts-radius-sm)',
  'control-height-xs': 'calc(1.5rem * var(--ts-density-scale))',
  'control-height-sm': 'calc(1.875rem * var(--ts-density-scale))',
  'control-height-md': 'calc(2.375rem * var(--ts-density-scale))',
  'control-height-lg': 'calc(2.875rem * var(--ts-density-scale))',
  'control-height-xl': 'calc(3.25rem * var(--ts-density-scale))',
  'icon-size-sm': '0.875rem',
  'icon-size-md': '1rem',
  'icon-size-lg': '1.25rem',
  'container-max-width': '75rem',
  'sidebar-width': '17rem',
} as const;

export const TYPOGRAPHY_TOKENS = {
  ...FONT_FAMILY_TOKENS,
  ...FONT_WEIGHT_TOKENS,
  ...FONT_SIZE_TOKENS,
  ...LINE_HEIGHT_TOKENS,
  ...LETTER_SPACING_TOKENS,
} as const;

export function buildAccentRamp(hue: number, chroma = 0.2) {
  return {
    solid: formatOklch({ l: 0.49, c: chroma, h: hue }),
    hover: formatOklch({ l: 0.43, c: chroma, h: hue }),
    soft: formatOklch({ l: 0.94, c: Math.min(chroma, 0.045), h: hue }),
    ink: formatOklch({ l: 0.4, c: chroma, h: hue }),
    darkSolid: formatOklch({ l: 0.52, c: chroma, h: hue }),
    darkHover: formatOklch({ l: 0.58, c: chroma, h: hue }),
    darkSoft: formatOklch({ l: 0.27, c: Math.min(chroma, 0.08), h: hue }),
    darkInk: formatOklch({ l: 0.78, c: Math.min(chroma, 0.16), h: hue }),
  };
}

export const LIGHT_SEMANTIC_TOKENS: SemanticTokenMap = {
  'bg-canvas': formatOklch({ l: 0.985, c: 0.003, h: 255 }),
  'bg-surface': formatOklch({ l: 1, c: 0, h: 0 }),
  'bg-elevated': formatOklch({ l: 0.996, c: 0.002, h: 255 }),
  'bg-muted': formatOklch({ l: 0.955, c: 0.006, h: 255 }),
  'bg-glass': formatOklch({ l: 0.99, c: 0.004, h: 255, alpha: 0.76 }),
  'bg-overlay': formatOklch({ l: 0.14, c: 0.015, h: 260, alpha: 0.56 }),
  'ink-primary': formatOklch({ l: 0.18, c: 0.014, h: 260 }),
  'ink-secondary': formatOklch({ l: 0.4, c: 0.015, h: 258 }),
  'ink-muted': formatOklch({ l: 0.51, c: 0.012, h: 258 }),
  'ink-on-accent': formatOklch({ l: 0.99, c: 0.002, h: 255 }),
  'border-subtle': formatOklch({ l: 0.91, c: 0.008, h: 255 }),
  'border-default': formatOklch({ l: 0.84, c: 0.01, h: 255 }),
  'border-strong': formatOklch({ l: 0.68, c: 0.014, h: 255 }),
  'border-glass': formatOklch({ l: 0.86, c: 0.01, h: 255, alpha: 0.65 }),
  'input-bg': formatOklch({ l: 1, c: 0, h: 0 }),
  'input-border': formatOklch({ l: 0.84, c: 0.01, h: 255 }),
  'focus-ring': formatOklch({ l: 0.5, c: 0.21, h: 258 }),
  'accent-solid': formatOklch({ l: 0.49, c: 0.21, h: 258 }),
  'accent-hover': formatOklch({ l: 0.43, c: 0.21, h: 258 }),
  'accent-soft': formatOklch({ l: 0.94, c: 0.035, h: 258 }),
  'accent-ink': formatOklch({ l: 0.41, c: 0.2, h: 258 }),
  'secondary-solid': formatOklch({ l: 0.47, c: 0.15, h: 215 }),
  'secondary-hover': formatOklch({ l: 0.41, c: 0.15, h: 215 }),
  'secondary-soft': formatOklch({ l: 0.94, c: 0.03, h: 215 }),
  'secondary-ink': formatOklch({ l: 0.38, c: 0.14, h: 215 }),
  'danger-solid': formatOklch({ l: 0.51, c: 0.22, h: 24 }),
  'danger-soft': formatOklch({ l: 0.95, c: 0.03, h: 24 }),
  'danger-ink': formatOklch({ l: 0.41, c: 0.2, h: 24 }),
  'success-solid': formatOklch({ l: 0.51, c: 0.17, h: 155 }),
  'success-soft': formatOklch({ l: 0.95, c: 0.03, h: 155 }),
  'success-ink': formatOklch({ l: 0.37, c: 0.15, h: 155 }),
  'warning-solid': formatOklch({ l: 0.71, c: 0.17, h: 75 }),
  'warning-soft': formatOklch({ l: 0.96, c: 0.04, h: 75 }),
  'warning-ink': formatOklch({ l: 0.42, c: 0.14, h: 65 }),
  'info-solid': formatOklch({ l: 0.52, c: 0.16, h: 225 }),
  'info-soft': formatOklch({ l: 0.95, c: 0.03, h: 225 }),
  'info-ink': formatOklch({ l: 0.4, c: 0.15, h: 225 }),
  'chart-1': formatOklch({ l: 0.49, c: 0.21, h: 258 }),
  'chart-2': formatOklch({ l: 0.52, c: 0.16, h: 225 }),
  'chart-3': formatOklch({ l: 0.51, c: 0.17, h: 155 }),
  'chart-4': formatOklch({ l: 0.68, c: 0.17, h: 75 }),
  'chart-5': formatOklch({ l: 0.53, c: 0.21, h: 24 }),
  'highlight-inset': formatOklch({ l: 1, c: 0, h: 0, alpha: 0.22 }),
};

export const DARK_SEMANTIC_TOKENS: SemanticTokenMap = {
  'bg-canvas': formatOklch({ l: 0.14, c: 0.012, h: 262 }),
  'bg-surface': formatOklch({ l: 0.18, c: 0.014, h: 262 }),
  'bg-elevated': formatOklch({ l: 0.22, c: 0.016, h: 262 }),
  'bg-muted': formatOklch({ l: 0.24, c: 0.014, h: 262 }),
  'bg-glass': formatOklch({ l: 0.2, c: 0.018, h: 262, alpha: 0.72 }),
  'bg-overlay': formatOklch({ l: 0.08, c: 0.01, h: 262, alpha: 0.74 }),
  'ink-primary': formatOklch({ l: 0.96, c: 0.005, h: 255 }),
  'ink-secondary': formatOklch({ l: 0.76, c: 0.01, h: 258 }),
  'ink-muted': formatOklch({ l: 0.63, c: 0.012, h: 258 }),
  'ink-on-accent': formatOklch({ l: 0.99, c: 0.002, h: 255 }),
  'border-subtle': formatOklch({ l: 0.27, c: 0.014, h: 262 }),
  'border-default': formatOklch({ l: 0.34, c: 0.016, h: 262 }),
  'border-strong': formatOklch({ l: 0.46, c: 0.018, h: 262 }),
  'border-glass': formatOklch({ l: 0.42, c: 0.018, h: 262, alpha: 0.45 }),
  'input-bg': formatOklch({ l: 0.16, c: 0.013, h: 262 }),
  'input-border': formatOklch({ l: 0.34, c: 0.016, h: 262 }),
  'focus-ring': formatOklch({ l: 0.71, c: 0.18, h: 258 }),
  'accent-solid': formatOklch({ l: 0.56, c: 0.21, h: 258 }),
  'accent-hover': formatOklch({ l: 0.62, c: 0.21, h: 258 }),
  'accent-soft': formatOklch({ l: 0.27, c: 0.06, h: 258 }),
  'accent-ink': formatOklch({ l: 0.78, c: 0.16, h: 258 }),
  'secondary-solid': formatOklch({ l: 0.58, c: 0.15, h: 215 }),
  'secondary-hover': formatOklch({ l: 0.64, c: 0.15, h: 215 }),
  'secondary-soft': formatOklch({ l: 0.26, c: 0.05, h: 215 }),
  'secondary-ink': formatOklch({ l: 0.8, c: 0.13, h: 215 }),
  'danger-solid': formatOklch({ l: 0.56, c: 0.21, h: 24 }),
  'danger-soft': formatOklch({ l: 0.27, c: 0.07, h: 24 }),
  'danger-ink': formatOklch({ l: 0.8, c: 0.15, h: 24 }),
  'success-solid': formatOklch({ l: 0.61, c: 0.17, h: 155 }),
  'success-soft': formatOklch({ l: 0.26, c: 0.05, h: 155 }),
  'success-ink': formatOklch({ l: 0.78, c: 0.14, h: 155 }),
  'warning-solid': formatOklch({ l: 0.76, c: 0.16, h: 75 }),
  'warning-soft': formatOklch({ l: 0.28, c: 0.06, h: 75 }),
  'warning-ink': formatOklch({ l: 0.84, c: 0.14, h: 75 }),
  'info-solid': formatOklch({ l: 0.62, c: 0.15, h: 225 }),
  'info-soft': formatOklch({ l: 0.26, c: 0.05, h: 225 }),
  'info-ink': formatOklch({ l: 0.8, c: 0.13, h: 225 }),
  'chart-1': formatOklch({ l: 0.65, c: 0.2, h: 258 }),
  'chart-2': formatOklch({ l: 0.67, c: 0.16, h: 215 }),
  'chart-3': formatOklch({ l: 0.68, c: 0.17, h: 155 }),
  'chart-4': formatOklch({ l: 0.76, c: 0.16, h: 75 }),
  'chart-5': formatOklch({ l: 0.64, c: 0.2, h: 24 }),
  'highlight-inset': formatOklch({ l: 1, c: 0, h: 0, alpha: 0.1 }),
};

export interface ContrastAuditResult {
  pair: string;
  fgKey: SemanticTokenKey;
  bgKey: SemanticTokenKey;
  ratio: number;
  minimum: number;
  passes: boolean;
  suggestedFg?: string;
}

export function validateContrastPairs(tokens: SemanticTokenMap): ContrastAuditResult[] {
  const checks: Array<[SemanticTokenKey, SemanticTokenKey, number]> = [
    ['ink-primary', 'bg-canvas', 4.5],
    ['ink-primary', 'bg-surface', 4.5],
    ['ink-secondary', 'bg-surface', 4.5],
    ['ink-on-accent', 'accent-solid', 4.5],
    ['accent-ink', 'accent-soft', 4.5],
    ['secondary-ink', 'secondary-soft', 4.5],
    ['danger-ink', 'danger-soft', 4.5],
    ['success-ink', 'success-soft', 4.5],
    ['warning-ink', 'warning-soft', 4.5],
    ['info-ink', 'info-soft', 4.5],
  ];

  return checks.map(([fgKey, bgKey, minimum]) => {
    const fg = parseAnyColor(tokens[fgKey]);
    const bg = parseAnyColor(tokens[bgKey]);
    if (!fg || !bg) {
      return {
        pair: `${fgKey} on ${bgKey}`,
        fgKey,
        bgKey,
        ratio: 0,
        minimum,
        passes: false,
      };
    }
    const ratio = Number(contrastRatio(fg, bg).toFixed(2));
    const passes = ratio >= minimum;
    return {
      pair: `${fgKey} on ${bgKey}`,
      fgKey,
      bgKey,
      ratio,
      minimum,
      passes,
      ...(passes ? {} : { suggestedFg: suggestAccessibleColor(fg, bg, minimum).formatted }),
    };
  });
}

export function getFullTokenCatalog() {
  return {
    typography: TYPOGRAPHY_TOKENS,
    spacing: SPACING_TOKENS,
    layoutSpacing: LAYOUT_SPACING_TOKENS,
    radius: RADIUS_TOKENS,
    borders: BORDER_TOKENS,
    shadows: SHADOW_TOKENS,
    elevation: ELEVATION_TOKENS,
    zIndex: Z_INDEX_TOKENS,
    breakpoints: BREAKPOINT_TOKENS,
    motion: MOTION_TOKENS,
    focusRing: FOCUS_RING_TOKENS,
    componentDimensions: COMPONENT_DIMENSION_TOKENS,
    semanticLight: LIGHT_SEMANTIC_TOKENS,
    semanticDark: DARK_SEMANTIC_TOKENS,
  };
}

export function generateCssVariables(): string {
  const toVars = (map: Record<string, string>, prefix = '--ts-') =>
    Object.entries(map)
      .map(([k, v]) => `  ${prefix}${k}: ${v};`)
      .join('\n');

  return [
    ':root {',
    toVars(TYPOGRAPHY_TOKENS),
    toVars(SPACING_TOKENS, '--ts-space-'),
    toVars(LAYOUT_SPACING_TOKENS),
    toVars(RADIUS_TOKENS, '--ts-radius-'),
    toVars(BORDER_TOKENS),
    toVars(SHADOW_TOKENS),
    toVars(ELEVATION_TOKENS),
    toVars(Z_INDEX_TOKENS),
    toVars(BREAKPOINT_TOKENS),
    toVars(MOTION_TOKENS),
    toVars(FOCUS_RING_TOKENS),
    toVars(COMPONENT_DIMENSION_TOKENS),
    toVars(LIGHT_SEMANTIC_TOKENS),
    '  --ts-dark-tracking-offset: 0em;',
    '}',
    '',
    ':root[data-color-scheme="dark"], .dark, [data-color-scheme="dark"] {',
    toVars(DARK_SEMANTIC_TOKENS),
    '  --ts-dark-tracking-offset: 0.008em;',
    '}',
    '',
    '[data-density="compact"] { --ts-density-scale: 0.85; }',
    '[data-density="comfortable"] { --ts-density-scale: 1; }',
    '[data-density="spacious"] { --ts-density-scale: 1.15; }',
  ].join('\n');
}

export function generateTailwindThemeCss(): string {
  return [
    '@theme inline {',
    '  --color-canvas: var(--ts-bg-canvas);',
    '  --color-surface: var(--ts-bg-surface);',
    '  --color-elevated: var(--ts-bg-elevated);',
    '  --color-muted: var(--ts-bg-muted);',
    '  --color-glass: var(--ts-bg-glass);',
    '  --color-ink-primary: var(--ts-ink-primary);',
    '  --color-ink-secondary: var(--ts-ink-secondary);',
    '  --color-ink-muted: var(--ts-ink-muted);',
    '  --color-ink-on-accent: var(--ts-ink-on-accent);',
    '  --color-border-subtle: var(--ts-border-subtle);',
    '  --color-border-default: var(--ts-border-default);',
    '  --color-border-strong: var(--ts-border-strong);',
    '  --color-accent: var(--ts-accent-solid);',
    '  --color-accent-hover: var(--ts-accent-hover);',
    '  --color-accent-soft: var(--ts-accent-soft);',
    '  --color-accent-ink: var(--ts-accent-ink);',
    '  --color-secondary: var(--ts-secondary-solid);',
    '  --color-danger: var(--ts-danger-solid);',
    '  --color-success: var(--ts-success-solid);',
    '  --color-warning: var(--ts-warning-solid);',
    '  --color-info: var(--ts-info-solid);',
    '  --radius-control: var(--ts-radius-control);',
    '  --radius-surface: var(--ts-radius-surface);',
    '  --font-display: var(--ts-font-display);',
    '  --font-sans: var(--ts-font-sans);',
    '  --font-serif: var(--ts-font-serif);',
    '  --font-mono: var(--ts-font-mono);',
    '}',
  ].join('\n');
}

export function generateDtcgJson(): Record<string, unknown> {
  const wrap = (map: Record<string, string>, $type: string) =>
    Object.fromEntries(Object.entries(map).map(([key, value]) => [key, { $value: value, $type }]));

  return {
    $schema: 'https://tr.designtokens.org/format/',
    spacing: wrap(SPACING_TOKENS, 'dimension'),
    layoutSpacing: wrap(LAYOUT_SPACING_TOKENS, 'dimension'),
    radius: wrap(RADIUS_TOKENS, 'dimension'),
    borders: wrap(BORDER_TOKENS, 'dimension'),
    shadows: wrap(SHADOW_TOKENS, 'shadow'),
    elevation: wrap(ELEVATION_TOKENS, 'shadow'),
    zIndex: wrap(Z_INDEX_TOKENS, 'number'),
    breakpoints: wrap(BREAKPOINT_TOKENS, 'dimension'),
    motion: wrap(MOTION_TOKENS, 'duration'),
    typography: wrap(TYPOGRAPHY_TOKENS, 'typography'),
    semantic: {
      light: wrap(LIGHT_SEMANTIC_TOKENS, 'color'),
      dark: wrap(DARK_SEMANTIC_TOKENS, 'color'),
    },
  };
}
