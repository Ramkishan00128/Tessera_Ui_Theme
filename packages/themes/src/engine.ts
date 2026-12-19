import {
  DARK_SEMANTIC_TOKENS,
  LIGHT_SEMANTIC_TOKENS,
  NEUTRAL_PALETTES,
  buildAccentRamp,
  formatOklch,
  generateCssVariables,
  normalizeHue,
  parseAnyColor,
  suggestAccessibleColor,
  validateContrastPairs,
  type ContrastAuditResult,
  type NeutralPaletteId,
  type OklchColor,
  type SemanticTokenKey,
  type SemanticTokenMap,
} from '@tessera-ui/tokens';
import { ALL_BUILTIN_THEMES, STUDIO_THEME_PRESETS, THEME_PRESETS } from './presets.ts';
import {
  THEME_SCHEMA_VERSION,
  ThemeDefinitionSchema,
  isSafeCssValue,
  isSafeExternalFontUrl,
  type ColorSchemePreference,
  type ComponentThemeOverride,
  type ComponentThemeTarget,
  type ThemeDefinition,
  type ThemePresetId,
  type ThemeTokensConfig,
  type ThemeValidationResult,
  type ThemeVersionSnapshot,
} from './schema.ts';

/**
 * Predictable Theme Registry supporting runtime registration, listing, and lookup.
 */
export class ThemeRegistry {
  private readonly customThemes = new Map<string, ThemeDefinition>();

  register(theme: ThemeDefinition): ThemeDefinition {
    const parsed = ThemeDefinitionSchema.parse(theme) as ThemeDefinition;
    const normalized: ThemeDefinition = {
      ...parsed,
      version: parsed.version ?? THEME_SCHEMA_VERSION,
    };
    this.customThemes.set(normalized.id, normalized);
    return normalized;
  }

  unregister(id: string): boolean {
    return this.customThemes.delete(id);
  }

  get(id: string): ThemeDefinition | undefined {
    if (this.customThemes.has(id)) return this.customThemes.get(id);
    if (id === 'architect') return THEME_PRESETS.minimal;
    return ALL_BUILTIN_THEMES[id];
  }

  has(id: string): boolean {
    return this.get(id) !== undefined;
  }

  list(options: { includeBuiltIn?: boolean } = {}): ThemeDefinition[] {
    const { includeBuiltIn = true } = options;
    const result = new Map<string, ThemeDefinition>();
    if (includeBuiltIn) {
      for (const theme of Object.values(STUDIO_THEME_PRESETS)) {
        result.set(theme.id, theme);
      }
      for (const theme of Object.values(THEME_PRESETS)) {
        if (!result.has(theme.id)) result.set(theme.id, theme);
      }
    }
    for (const [id, theme] of this.customThemes.entries()) {
      result.set(id, theme);
    }
    return Array.from(result.values());
  }

  clearCustom(): void {
    this.customThemes.clear();
  }
}

export const defaultThemeRegistry = new ThemeRegistry();

export function registerTheme(theme: ThemeDefinition): ThemeDefinition {
  return defaultThemeRegistry.register(theme);
}

export function unregisterTheme(id: string): boolean {
  return defaultThemeRegistry.unregister(id);
}

export function getRegisteredTheme(id: string): ThemeDefinition | undefined {
  return defaultThemeRegistry.get(id);
}

export function listRegisteredThemes(options?: { includeBuiltIn?: boolean }): ThemeDefinition[] {
  return defaultThemeRegistry.list(options);
}

export function resolveThemePreset(id: string): ThemeDefinition {
  return defaultThemeRegistry.get(id) ?? THEME_PRESETS.minimal;
}

/**
 * Resolves `inheritsFrom` theme chains safely with cycle detection.
 */
export function resolveThemeInheritance(
  themeOrId: ThemeDefinition | string,
  lookup: (id: string) => ThemeDefinition | undefined = (id) => defaultThemeRegistry.get(id),
): ThemeDefinition {
  const initial =
    typeof themeOrId === 'string' ? (lookup(themeOrId) ?? THEME_PRESETS.minimal) : themeOrId;
  const chain: ThemeDefinition[] = [initial];
  const visited = new Set<string>([initial.id]);

  let current = initial;
  while (current.inheritsFrom && !visited.has(current.inheritsFrom)) {
    const parent = lookup(current.inheritsFrom);
    if (!parent) break;
    visited.add(parent.id);
    chain.unshift(parent);
    current = parent;
  }

  if (chain.length === 1) return initial;
  return chain.reduce<ThemeDefinition>((acc, item) => extendTheme(acc, item), chain[0]!);
}

export function extendTheme(
  baseId: ThemePresetId | ThemeDefinition | string,
  overrides: Partial<Omit<ThemeDefinition, 'config'>> & {
    config?: Partial<ThemeTokensConfig>;
  },
): ThemeDefinition {
  const base = typeof baseId === 'string' ? resolveThemePreset(baseId) : baseId;
  const mergedCompOverrides:
    Partial<Record<ComponentThemeTarget, ComponentThemeOverride>> | undefined =
    base.componentOverrides || overrides.componentOverrides
      ? {
          ...(base.componentOverrides ?? {}),
          ...(overrides.componentOverrides ?? {}),
        }
      : undefined;

  const hasCustomVars =
    Boolean(base.customVars && Object.keys(base.customVars).length > 0) ||
    Boolean(overrides.customVars && Object.keys(overrides.customVars).length > 0);

  return {
    ...base,
    ...overrides,
    config: {
      ...base.config,
      ...(overrides.config ?? {}),
    },
    lightOverrides: {
      ...base.lightOverrides,
      ...(overrides.lightOverrides ?? {}),
    },
    darkOverrides: {
      ...base.darkOverrides,
      ...(overrides.darkOverrides ?? {}),
    },
    ...(base.typography || overrides.typography
      ? { typography: { ...(base.typography ?? {}), ...(overrides.typography ?? {}) } }
      : {}),
    ...(base.layoutShape || overrides.layoutShape
      ? { layoutShape: { ...(base.layoutShape ?? {}), ...(overrides.layoutShape ?? {}) } }
      : {}),
    ...(base.motion || overrides.motion
      ? {
          motion: {
            ...(base.motion ?? {}),
            ...(overrides.motion ?? {}),
            ...(base.motion?.componentPresets || overrides.motion?.componentPresets
              ? {
                  componentPresets: {
                    ...(base.motion?.componentPresets ?? {}),
                    ...(overrides.motion?.componentPresets ?? {}),
                  },
                }
              : {}),
          },
        }
      : {}),
    ...((overrides.chartPalette ?? base.chartPalette)
      ? { chartPalette: overrides.chartPalette ?? base.chartPalette }
      : {}),
    ...(mergedCompOverrides ? { componentOverrides: mergedCompOverrides } : {}),
    ...(hasCustomVars
      ? {
          customVars: {
            ...(base.customVars ?? {}),
            ...(overrides.customVars ?? {}),
          },
        }
      : {}),
  };
}

export function createBrandTheme(options: {
  id: string;
  label: string;
  hue: number;
  chroma?: number;
  neutral?: NeutralPaletteId;
  base?: ThemePresetId;
}): ThemeDefinition {
  const ramp = buildAccentRamp(options.hue, options.chroma ?? 0.2);
  const neutral = NEUTRAL_PALETTES[options.neutral ?? 'slate'];

  return extendTheme(options.base ?? 'minimal', {
    id: options.id,
    label: options.label,
    direction: `Custom Brand (${options.label})`,
    lightOverrides: {
      'bg-canvas': formatOklch({ l: 0.985, c: neutral.chroma * 0.4, h: neutral.hue }),
      'accent-solid': ramp.solid,
      'accent-hover': ramp.hover,
      'accent-soft': ramp.soft,
      'accent-ink': ramp.ink,
      'focus-ring': ramp.solid,
    },
    darkOverrides: {
      'bg-canvas': formatOklch({ l: 0.14, c: neutral.chroma, h: neutral.hue }),
      'bg-surface': formatOklch({ l: 0.18, c: neutral.chroma * 1.1, h: neutral.hue }),
      'accent-solid': ramp.darkSolid,
      'accent-hover': ramp.darkHover,
      'accent-soft': ramp.darkSoft,
      'accent-ink': ramp.darkInk,
      'focus-ring': ramp.darkHover,
    },
  });
}

export function resolveSemanticTokens(
  theme: ThemeDefinition | ThemePresetId | string,
  colorScheme: 'light' | 'dark',
): SemanticTokenMap {
  const def = resolveThemeInheritance(theme);
  const base = colorScheme === 'dark' ? DARK_SEMANTIC_TOKENS : LIGHT_SEMANTIC_TOKENS;
  const overrides = colorScheme === 'dark' ? def.darkOverrides : def.lightOverrides;
  const merged = { ...base, ...overrides };

  if (def.chartPalette) {
    merged['chart-1'] = def.chartPalette[0];
    merged['chart-2'] = def.chartPalette[1];
    merged['chart-3'] = def.chartPalette[2];
    merged['chart-4'] = def.chartPalette[3];
    merged['chart-5'] = def.chartPalette[4];
  }

  return merged;
}

export function resolveTokenValue(
  theme: ThemeDefinition | string,
  tokenKey: SemanticTokenKey,
  colorScheme: 'light' | 'dark' = 'light',
): string {
  return resolveSemanticTokens(theme, colorScheme)[tokenKey];
}

export function resolveComponentOverrideVars(
  componentOverrides?: Partial<Record<ComponentThemeTarget, ComponentThemeOverride>>,
): Record<string, string> {
  if (!componentOverrides) return {};
  const vars: Record<string, string> = {};
  const propMap: Array<[keyof ComponentThemeOverride, string]> = [
    ['background', 'bg'],
    ['foreground', 'fg'],
    ['border', 'border'],
    ['radius', 'radius'],
    ['shadow', 'shadow'],
    ['paddingX', 'px'],
    ['paddingY', 'py'],
    ['fontSize', 'font-size'],
    ['fontWeight', 'font-weight'],
    ['hoverBackground', 'hover-bg'],
    ['activeScale', 'active-scale'],
  ];

  for (const [target, override] of Object.entries(componentOverrides) as Array<
    [ComponentThemeTarget, ComponentThemeOverride | undefined]
  >) {
    if (!override) continue;
    for (const [propKey, cssSuffix] of propMap) {
      const value = override[propKey];
      if (typeof value === 'string' && value.trim()) {
        vars[`--ts-comp-${target}-${cssSuffix}`] = value.trim();
      }
    }
  }
  return vars;
}

export interface GenerateThemeOptions {
  id?: string;
  label?: string;
  primaryColor: string;
  secondaryColor?: string;
  direction?: 'modern' | 'minimal' | 'editorial' | 'glass' | 'luxury' | 'neon' | 'high-contrast';
  mode?: 'light' | 'dark';
  targetContrast?: 'AA' | 'AAA';
  neutral?: NeutralPaletteId;
}

export interface GeneratedThemeOutput {
  theme: ThemeDefinition;
  lightAudit: ContrastAuditResult[];
  darkAudit: ContrastAuditResult[];
  allPassing: boolean;
}

/**
 * Intelligent Theme Generator: computes full semantic color hierarchy, chart palettes,
 * and WCAG contrast-validated foreground/background pairings from a primary + optional secondary color.
 */
export function generateCohesiveTheme(options: GenerateThemeOptions): GeneratedThemeOutput {
  const parsedPrimary = parseAnyColor(options.primaryColor);
  if (!parsedPrimary) {
    throw new Error(
      `Invalid primary color "${options.primaryColor}". Use HEX, RGB, HSL, or OKLCH.`,
    );
  }
  const parsedSecondary = options.secondaryColor ? parseAnyColor(options.secondaryColor) : null;
  if (options.secondaryColor && !parsedSecondary) {
    throw new Error(
      `Invalid secondary color "${options.secondaryColor}". Use HEX, RGB, HSL, or OKLCH.`,
    );
  }

  const secondaryBase: OklchColor = parsedSecondary ?? {
    l: parsedPrimary.l,
    c: Math.max(0.08, parsedPrimary.c * 0.85),
    h: normalizeHue(parsedPrimary.h + 150),
  };

  const minRatio = options.targetContrast === 'AAA' ? 7.0 : 4.5;
  const direction = options.direction ?? 'modern';
  const mode = options.mode ?? 'light';
  const neutralSpec =
    NEUTRAL_PALETTES[options.neutral ?? (direction === 'editorial' ? 'stone' : 'slate')];

  const basePresetMap: Record<NonNullable<GenerateThemeOptions['direction']>, ThemePresetId> = {
    modern: 'minimal',
    minimal: 'minimal',
    editorial: 'editorial',
    glass: 'glass',
    luxury: 'luxury',
    neon: 'expressive',
    'high-contrast': 'high-contrast',
  };

  const basePreset = THEME_PRESETS[basePresetMap[direction]];
  const highContrast = direction === 'high-contrast';

  const lightCanvas: OklchColor = highContrast
    ? { l: 1, c: 0, h: 0 }
    : { l: 0.985, c: neutralSpec.chroma * 0.4, h: neutralSpec.hue };
  const lightSurface: OklchColor = highContrast
    ? { l: 1, c: 0, h: 0 }
    : { l: 0.997, c: neutralSpec.chroma * 0.2, h: neutralSpec.hue };
  const lightMuted: OklchColor = highContrast
    ? { l: 0.94, c: 0, h: 0 }
    : { l: 0.948, c: neutralSpec.chroma * 0.8, h: neutralSpec.hue };

  const darkCanvas: OklchColor = highContrast
    ? { l: 0, c: 0, h: 0 }
    : { l: 0.13, c: neutralSpec.chroma * 1.1, h: neutralSpec.hue };
  const darkSurface: OklchColor = highContrast
    ? { l: 0.06, c: 0, h: 0 }
    : { l: 0.175, c: neutralSpec.chroma * 1.25, h: neutralSpec.hue };
  const darkMuted: OklchColor = highContrast
    ? { l: 0.14, c: 0, h: 0 }
    : { l: 0.23, c: neutralSpec.chroma * 1.2, h: neutralSpec.hue };

  const ensureFg = (candidate: OklchColor, bg: OklchColor, ratio = minRatio): string =>
    suggestAccessibleColor(candidate, bg, ratio).formatted;

  const lightAccentSolid: OklchColor = {
    l: options.targetContrast === 'AAA' ? 0.36 : Math.min(0.5, Math.max(0.32, parsedPrimary.l)),
    c: Math.max(0.06, parsedPrimary.c),
    h: parsedPrimary.h,
  };
  const lightOnAccentCandidate: OklchColor =
    lightAccentSolid.l > 0.62
      ? { l: 0.12, c: 0.01, h: parsedPrimary.h }
      : { l: 0.99, c: 0.002, h: parsedPrimary.h };
  const lightAccentSoft: OklchColor = {
    l: 0.94,
    c: Math.min(0.045, Math.max(0.02, parsedPrimary.c * 0.22)),
    h: parsedPrimary.h,
  };

  const lightSecondarySolid: OklchColor = {
    l: options.targetContrast === 'AAA' ? 0.36 : Math.min(0.5, Math.max(0.32, secondaryBase.l)),
    c: Math.max(0.06, secondaryBase.c),
    h: secondaryBase.h,
  };
  const lightSecondarySoft: OklchColor = {
    l: 0.94,
    c: Math.min(0.04, Math.max(0.02, secondaryBase.c * 0.2)),
    h: secondaryBase.h,
  };

  const darkAccentSolid: OklchColor = {
    l: options.targetContrast === 'AAA' ? 0.78 : Math.min(0.74, Math.max(0.56, parsedPrimary.l)),
    c: Math.max(0.06, parsedPrimary.c),
    h: parsedPrimary.h,
  };
  const darkOnAccentCandidate: OklchColor =
    darkAccentSolid.l >= 0.6
      ? { l: 0.12, c: 0.015, h: parsedPrimary.h }
      : { l: 0.99, c: 0.002, h: parsedPrimary.h };
  const darkAccentSoft: OklchColor = {
    l: 0.25,
    c: Math.min(0.08, Math.max(0.03, parsedPrimary.c * 0.35)),
    h: parsedPrimary.h,
  };

  const darkSecondarySolid: OklchColor = {
    l: options.targetContrast === 'AAA' ? 0.78 : Math.min(0.74, Math.max(0.56, secondaryBase.l)),
    c: Math.max(0.06, secondaryBase.c),
    h: secondaryBase.h,
  };
  const darkSecondarySoft: OklchColor = {
    l: 0.25,
    c: Math.min(0.07, Math.max(0.03, secondaryBase.c * 0.32)),
    h: secondaryBase.h,
  };

  const chartPalette: [string, string, string, string, string] = [
    formatOklch({ l: 0.54, c: Math.max(0.14, parsedPrimary.c), h: parsedPrimary.h }),
    formatOklch({ l: 0.56, c: Math.max(0.14, secondaryBase.c), h: secondaryBase.h }),
    formatOklch({ l: 0.56, c: 0.16, h: normalizeHue(parsedPrimary.h + 72) }),
    formatOklch({ l: 0.65, c: 0.16, h: normalizeHue(parsedPrimary.h + 144) }),
    formatOklch({ l: 0.55, c: 0.18, h: normalizeHue(parsedPrimary.h + 216) }),
  ];

  const id =
    options.id ?? `generated-${direction}-${Math.round(parsedPrimary.h)}-${mode}`.toLowerCase();
  const label = options.label ?? `Generated ${direction[0]!.toUpperCase()}${direction.slice(1)}`;

  const lightInkPrimary = ensureFg(
    { l: 0.16, c: neutralSpec.chroma, h: neutralSpec.hue },
    lightSurface,
    minRatio,
  );
  const lightInkSecondary = ensureFg(
    { l: 0.38, c: neutralSpec.chroma, h: neutralSpec.hue },
    lightSurface,
    minRatio,
  );
  const darkInkPrimary = ensureFg(
    { l: 0.96, c: neutralSpec.chroma * 0.5, h: neutralSpec.hue },
    darkSurface,
    minRatio,
  );
  const darkInkSecondary = ensureFg(
    { l: 0.78, c: neutralSpec.chroma, h: neutralSpec.hue },
    darkSurface,
    minRatio,
  );

  const theme: ThemeDefinition = extendTheme(basePreset, {
    id,
    version: THEME_SCHEMA_VERSION,
    builtIn: false,
    label,
    direction: `Generated · ${direction} (${options.targetContrast ?? 'AA'})`,
    description: `Generated cohesive ${mode} theme from ${options.primaryColor} validated for WCAG ${options.targetContrast ?? 'AA'}.`,
    defaultColorScheme: mode,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lightOverrides: {
      'bg-canvas': formatOklch(lightCanvas),
      'bg-surface': formatOklch(lightSurface),
      'bg-elevated': formatOklch(lightSurface),
      'bg-muted': formatOklch(lightMuted),
      'ink-primary': lightInkPrimary,
      'ink-secondary': lightInkSecondary,
      'ink-on-accent': ensureFg(lightOnAccentCandidate, lightAccentSolid, minRatio),
      'border-subtle': formatOklch({
        l: highContrast ? 0.28 : 0.9,
        c: neutralSpec.chroma,
        h: neutralSpec.hue,
      }),
      'border-default': formatOklch({
        l: highContrast ? 0.15 : 0.82,
        c: neutralSpec.chroma,
        h: neutralSpec.hue,
      }),
      'accent-solid': formatOklch(lightAccentSolid),
      'accent-hover': formatOklch({
        ...lightAccentSolid,
        l: Math.max(0.24, lightAccentSolid.l - 0.06),
      }),
      'accent-soft': formatOklch(lightAccentSoft),
      'accent-ink': ensureFg(
        { l: 0.36, c: parsedPrimary.c, h: parsedPrimary.h },
        lightAccentSoft,
        minRatio,
      ),
      'secondary-solid': formatOklch(lightSecondarySolid),
      'secondary-hover': formatOklch({
        ...lightSecondarySolid,
        l: Math.max(0.24, lightSecondarySolid.l - 0.06),
      }),
      'secondary-soft': formatOklch(lightSecondarySoft),
      'secondary-ink': ensureFg(
        { l: 0.36, c: secondaryBase.c, h: secondaryBase.h },
        lightSecondarySoft,
        minRatio,
      ),
      'focus-ring': formatOklch(lightAccentSolid),
    },
    darkOverrides: {
      'bg-canvas': formatOklch(darkCanvas),
      'bg-surface': formatOklch(darkSurface),
      'bg-elevated': formatOklch({
        l: Math.min(0.26, darkSurface.l + 0.04),
        c: darkSurface.c,
        h: darkSurface.h,
      }),
      'bg-muted': formatOklch(darkMuted),
      'ink-primary': darkInkPrimary,
      'ink-secondary': darkInkSecondary,
      'ink-on-accent': ensureFg(darkOnAccentCandidate, darkAccentSolid, minRatio),
      'border-subtle': formatOklch({
        l: highContrast ? 0.72 : 0.27,
        c: neutralSpec.chroma,
        h: neutralSpec.hue,
      }),
      'border-default': formatOklch({
        l: highContrast ? 0.9 : 0.36,
        c: neutralSpec.chroma,
        h: neutralSpec.hue,
      }),
      'accent-solid': formatOklch(darkAccentSolid),
      'accent-hover': formatOklch({
        ...darkAccentSolid,
        l: Math.min(0.84, darkAccentSolid.l + 0.06),
      }),
      'accent-soft': formatOklch(darkAccentSoft),
      'accent-ink': ensureFg(
        { l: 0.84, c: Math.min(0.18, parsedPrimary.c), h: parsedPrimary.h },
        darkAccentSoft,
        minRatio,
      ),
      'secondary-solid': formatOklch(darkSecondarySolid),
      'secondary-hover': formatOklch({
        ...darkSecondarySolid,
        l: Math.min(0.84, darkSecondarySolid.l + 0.06),
      }),
      'secondary-soft': formatOklch(darkSecondarySoft),
      'secondary-ink': ensureFg(
        { l: 0.84, c: Math.min(0.16, secondaryBase.c), h: secondaryBase.h },
        darkSecondarySoft,
        minRatio,
      ),
      'focus-ring': formatOklch(darkAccentSolid),
    },
    chartPalette,
  });

  // Guarantee all semantic pairs (including status soft inks) meet target minRatio
  for (const scheme of ['light', 'dark'] as const) {
    const resolved = resolveSemanticTokens(theme, scheme);
    const overrides = scheme === 'dark' ? theme.darkOverrides : theme.lightOverrides;
    const audits = validateContrastPairs(resolved);
    for (const audit of audits) {
      if (audit.ratio < minRatio) {
        const fgParsed = parseAnyColor(resolved[audit.fgKey]);
        const bgParsed = parseAnyColor(resolved[audit.bgKey]);
        if (fgParsed && bgParsed) {
          overrides[audit.fgKey] = suggestAccessibleColor(fgParsed, bgParsed, minRatio).formatted;
        }
      }
    }
  }

  const lightAudit = validateContrastPairs(resolveSemanticTokens(theme, 'light'));
  const darkAudit = validateContrastPairs(resolveSemanticTokens(theme, 'dark'));
  const allPassing =
    lightAudit.every((a) => a.ratio >= minRatio) && darkAudit.every((a) => a.ratio >= minRatio);

  return { theme, lightAudit, darkAudit, allPassing };
}

function stripUnsafeKeys(input: unknown): unknown {
  if (Array.isArray(input)) {
    return input.map(stripUnsafeKeys);
  }
  if (input && typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
      out[key] = stripUnsafeKeys(value);
    }
    return out;
  }
  return input;
}

export interface ThemeMigrationResult {
  theme: ThemeDefinition;
  migratedFrom?: string;
}

/**
 * Migrates v1.0 or legacy unversioned theme payloads to Theme Schema v2.0.0.
 */
export function migrateThemePayload(rawPayload: unknown): ThemeMigrationResult {
  const sanitized = stripUnsafeKeys(rawPayload);
  if (!sanitized || typeof sanitized !== 'object') {
    throw new Error('Theme payload must be a JSON object.');
  }

  const obj = sanitized as Record<string, unknown>;
  const rootVersion = typeof obj.version === 'string' ? obj.version : undefined;
  const candidate = (
    'theme' in obj && obj.theme && typeof obj.theme === 'object' ? obj.theme : obj
  ) as Record<string, unknown>;

  const candidateVersion = typeof candidate.version === 'string' ? candidate.version : rootVersion;
  const migratedFrom =
    !candidateVersion || candidateVersion.startsWith('1.')
      ? (candidateVersion ?? '1.0')
      : undefined;

  const validated = ThemeDefinitionSchema.parse({
    ...candidate,
    version: THEME_SCHEMA_VERSION,
  }) as ThemeDefinition;

  return {
    theme: validated,
    migratedFrom,
  };
}

export function validateThemeDefinition(theme: ThemeDefinition): ThemeValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const parsed = ThemeDefinitionSchema.safeParse(theme);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      errors.push(`${issue.path.join('.') || 'root'}: ${issue.message}`);
    }
  }

  if (
    theme.typography?.externalFontUrl &&
    !isSafeExternalFontUrl(theme.typography.externalFontUrl)
  ) {
    errors.push('typography.externalFontUrl must be an HTTPS URL from an approved font host.');
  }

  const lightContrast = validateContrastPairs(resolveSemanticTokens(theme, 'light'));
  const darkContrast = validateContrastPairs(resolveSemanticTokens(theme, 'dark'));

  for (const audit of lightContrast) {
    if (!audit.passes) {
      warnings.push(
        `Light mode: ${audit.pair} contrast is ${audit.ratio}:1 (minimum ${audit.minimum}:1).`,
      );
    }
  }
  for (const audit of darkContrast) {
    if (!audit.passes) {
      warnings.push(
        `Dark mode: ${audit.pair} contrast is ${audit.ratio}:1 (minimum ${audit.minimum}:1).`,
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    lightContrast,
    darkContrast,
  };
}

export function exportThemeJson(theme: ThemeDefinition): string {
  return JSON.stringify(
    {
      $schema: 'https://tessera-ui.dev/schemas/theme.v2.json',
      version: THEME_SCHEMA_VERSION,
      theme: {
        ...theme,
        version: theme.version ?? THEME_SCHEMA_VERSION,
      },
    },
    null,
    2,
  );
}

export function importThemeJson(rawJson: string): ThemeDefinition {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err) {
    throw new Error(
      `Malformed JSON: ${err instanceof Error ? err.message : 'unable to parse JSON input.'}`,
      { cause: err },
    );
  }
  return migrateThemePayload(parsed).theme;
}

export function importThemeJsonDetailed(rawJson: string): {
  theme: ThemeDefinition;
  validation: ThemeValidationResult;
  migratedFrom?: string;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err) {
    throw new Error(
      `Malformed JSON: ${err instanceof Error ? err.message : 'unable to parse JSON input.'}`,
      { cause: err },
    );
  }
  const { theme, migratedFrom } = migrateThemePayload(parsed);
  const validation = validateThemeDefinition(theme);
  return { theme, validation, migratedFrom };
}

function assertSafeThemeSelectorId(themeId: string): string {
  if (!/^[a-zA-Z0-9_-]+$/.test(themeId)) {
    throw new Error(`Unsafe theme selector ID "${themeId}".`);
  }
  return themeId;
}

function formatVarBlock(map: Record<string, string | undefined>): string {
  return Object.entries(map)
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string')
    .map(([key, value]) => {
      const propName = key.startsWith('--') ? key : `--ts-${key}`;
      if (!/^--[a-zA-Z0-9_-]+$/.test(propName)) {
        throw new Error(`Unsafe CSS custom property name "${key}".`);
      }
      if (!isSafeCssValue(value)) {
        throw new Error(`Unsafe CSS custom property value for "${propName}".`);
      }
      return `  ${propName}: ${value};`;
    })
    .join('\n');
}

function collectExtendedThemeVars(theme: ThemeDefinition): Record<string, string> {
  const vars: Record<string, string> = {};
  if (theme.typography) {
    const t = theme.typography;
    if (t.fontDisplay) vars['--ts-font-display'] = t.fontDisplay;
    if (t.fontSans) vars['--ts-font-sans'] = t.fontSans;
    if (t.fontMono) vars['--ts-font-mono'] = t.fontMono;
    if (t.weightRegular) vars['--ts-font-weight-regular'] = t.weightRegular;
    if (t.weightMedium) vars['--ts-font-weight-medium'] = t.weightMedium;
    if (t.weightSemibold) vars['--ts-font-weight-semibold'] = t.weightSemibold;
    if (t.weightBold) vars['--ts-font-weight-bold'] = t.weightBold;
    if (t.letterSpacingOffset) vars['--ts-dark-tracking-offset'] = t.letterSpacingOffset;
    if (t.bodyScale !== undefined && t.bodyScale !== 1) {
      vars['--ts-text-body-md'] = `${(0.9375 * t.bodyScale).toFixed(4)}rem`;
      vars['--ts-text-body-sm'] = `${(0.875 * t.bodyScale).toFixed(4)}rem`;
      vars['--ts-text-body-lg'] = `${(1.0625 * t.bodyScale).toFixed(4)}rem`;
    }
    if (t.headingScale !== undefined && t.headingScale !== 1) {
      vars['--ts-text-heading-1'] = `${(1.75 * t.headingScale).toFixed(4)}rem`;
      vars['--ts-text-heading-2'] = `${(1.375 * t.headingScale).toFixed(4)}rem`;
      vars['--ts-text-heading-3'] = `${(1.125 * t.headingScale).toFixed(4)}rem`;
      vars['--ts-text-heading-4'] = `${(1 * t.headingScale).toFixed(4)}rem`;
    }
    if (t.lineHeightScale !== undefined && t.lineHeightScale !== 1) {
      vars['--ts-leading-normal'] = (1.55 * t.lineHeightScale).toFixed(3);
      vars['--ts-leading-relaxed'] = (1.68 * t.lineHeightScale).toFixed(3);
    }
  }
  if (theme.layoutShape) {
    const l = theme.layoutShape;
    if (l.radiusBadge) vars['--ts-radius-badge'] = l.radiusBadge;
    if (l.outlineWidth) vars['--ts-focus-ring-width'] = l.outlineWidth;
    if (l.shadowIntensity !== undefined) vars['--ts-shadow-intensity'] = String(l.shadowIntensity);
    if (l.shadowBlur !== undefined) vars['--ts-shadow-blur'] = String(l.shadowBlur);
    if (l.overlayOpacity !== undefined) vars['--ts-overlay-opacity'] = String(l.overlayOpacity);
    if (l.spacingScale !== undefined) vars['--ts-spacing-scale'] = String(l.spacingScale);
    if (l.containerMaxWidth) vars['--ts-container-max-width'] = l.containerMaxWidth;
    if (l.sectionGap) vars['--ts-section-gap'] = l.sectionGap;
  }
  if (theme.motion) {
    const m = theme.motion;
    const scale =
      m.intensity === 'none'
        ? 0
        : (m.durationScale ??
          (m.intensity === 'subtle' ? 0.75 : m.intensity === 'expressive' ? 1.2 : 1));
    vars['--ts-motion-duration-scale'] = String(scale);
    if (m.durationBase !== undefined || scale !== 1) {
      const baseMs = m.durationBase ?? 200;
      vars['--ts-motion-duration-fast'] = `${Math.round(baseMs * 0.6 * scale)}ms`;
      vars['--ts-motion-duration-base'] = `${Math.round(baseMs * scale)}ms`;
      vars['--ts-motion-duration-slow'] = `${Math.round(baseMs * 1.6 * scale)}ms`;
      vars['--ts-motion-duration-deliberate'] = `${Math.round(baseMs * 2.4 * scale)}ms`;
    }
  }
  if (theme.chartPalette) {
    vars['--ts-chart-1'] = theme.chartPalette[0];
    vars['--ts-chart-2'] = theme.chartPalette[1];
    vars['--ts-chart-3'] = theme.chartPalette[2];
    vars['--ts-chart-4'] = theme.chartPalette[3];
    vars['--ts-chart-5'] = theme.chartPalette[4];
  }
  if (theme.componentOverrides) {
    Object.assign(vars, resolveComponentOverrideVars(theme.componentOverrides));
  }
  if (theme.customVars) {
    for (const [k, v] of Object.entries(theme.customVars)) {
      vars[k.startsWith('--') ? k : `--ts-${k}`] = v;
    }
  }
  return vars;
}

export function serializeThemeToCss(theme: ThemeDefinition): string {
  const safeId = assertSafeThemeSelectorId(theme.id);
  const configVars: Record<string, string> = {
    'radius-control': theme.config.radiusControl,
    'radius-surface': theme.config.radiusSurface,
    'border-width-control': theme.config.borderWidth,
    'border-width-surface': theme.config.borderWidth,
    'elevation-raised': theme.config.elevationRaised,
    'elevation-overlay': theme.config.elevationOverlay,
    'backdrop-blur': theme.config.backdropBlur,
    'font-display': theme.config.fontDisplay,
    'font-sans': theme.config.fontSans,
  };

  const extendedVars = collectExtendedThemeVars(theme);
  const blocks: string[] = [
    `[data-theme="${safeId}"] {\n${formatVarBlock({ ...configVars, ...theme.lightOverrides, ...extendedVars })}\n}`,
  ];

  if (Object.keys(theme.darkOverrides).length > 0) {
    blocks.push(
      `[data-theme="${safeId}"][data-color-scheme="dark"],\n.dark [data-theme="${safeId}"],\n[data-theme="${safeId}"].dark {\n${formatVarBlock(theme.darkOverrides)}\n}`,
    );
  }

  return blocks.join('\n\n');
}

export function exportThemeCssConfig(theme: ThemeDefinition): string {
  const safeId = assertSafeThemeSelectorId(theme.id);
  const safeLabel = theme.label.replace(/\*\//g, '').replace(/[\r\n]/g, ' ');
  const lightVars = getThemeInlineStyleVars(theme, 'light');
  const darkVars = getThemeInlineStyleVars(theme, 'dark');
  const densityScale =
    theme.config.density === 'compact'
      ? '0.85'
      : theme.config.density === 'spacious'
        ? '1.15'
        : '1';

  return [
    `/* Tessera UI Theme CSS Configuration — ${safeLabel} (${theme.version ?? THEME_SCHEMA_VERSION}) */`,
    `:root, [data-theme="${safeId}"] {`,
    `  --ts-density-scale: ${densityScale};`,
    formatVarBlock(lightVars),
    `}`,
    ``,
    `:root[data-color-scheme="dark"], .dark [data-theme="${safeId}"], [data-theme="${safeId}"][data-color-scheme="dark"] {`,
    formatVarBlock(darkVars),
    `}`,
  ].join('\n');
}

export function exportThemeTypeScript(theme: ThemeDefinition): string {
  const cleanTheme: ThemeDefinition = {
    ...theme,
    version: theme.version ?? THEME_SCHEMA_VERSION,
  };
  const safeIdentifier = theme.id
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, ch: string) => ch.toUpperCase())
    .replace(/^[^a-zA-Z_]+/, 'theme')
    .replace(/^(.)/, (ch) => ch.toLowerCase());

  return [
    `import type { ThemeDefinition } from '@tessera-ui/themes';`,
    ``,
    `export const ${safeIdentifier || 'customTheme'}Theme: ThemeDefinition = ${JSON.stringify(cleanTheme, null, 2)};`,
    ``,
  ].join('\n');
}

export function serializeAllThemesCss(): string {
  const emitted = new Map<string, ThemeDefinition>();
  for (const preset of Object.values(THEME_PRESETS)) {
    emitted.set(preset.id, preset);
  }
  for (const preset of Object.values(STUDIO_THEME_PRESETS)) {
    if (!emitted.has(preset.id)) {
      emitted.set(preset.id, preset);
    }
  }
  const presetsCss = Array.from(emitted.values()).map(serializeThemeToCss).join('\n\n');
  const accessibilityRules = [
    '@media (prefers-reduced-motion: reduce) {',
    '  :root {',
    '    --ts-motion-duration-fast: 0ms;',
    '    --ts-motion-duration-base: 0ms;',
    '    --ts-motion-duration-slow: 0ms;',
    '    --ts-motion-duration-deliberate: 0ms;',
    '  }',
    '}',
    '',
    '@media (forced-colors: active) {',
    '  :root {',
    '    --ts-focus-ring: Highlight;',
    '    --ts-border-default: ButtonText;',
    '  }',
    '}',
  ].join('\n');

  return `${generateCssVariables()}\n\n${presetsCss}\n\n${accessibilityRules}\n`;
}

export function resolveColorScheme(preference: ColorSchemePreference): 'light' | 'dark' {
  if (preference === 'light' || preference === 'dark') return preference;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function subscribeSystemColorScheme(
  callback: (scheme: 'light' | 'dark') => void,
): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mql = window.matchMedia('(prefers-color-scheme: dark)');
  const listener = (evt: MediaQueryListEvent) => callback(evt.matches ? 'dark' : 'light');
  mql.addEventListener('change', listener);
  return () => mql.removeEventListener('change', listener);
}

export function getThemeInlineStyleVars(
  theme: ThemeDefinition,
  colorScheme: 'light' | 'dark',
): Record<string, string> {
  const inherited = resolveThemeInheritance(theme);
  const resolvedSemantic = resolveSemanticTokens(inherited, colorScheme);
  const vars: Record<string, string> = {
    '--ts-radius-control': inherited.config.radiusControl,
    '--ts-radius-surface': inherited.config.radiusSurface,
    '--ts-border-width-control': inherited.config.borderWidth,
    '--ts-border-width-surface': inherited.config.borderWidth,
    '--ts-elevation-raised': inherited.config.elevationRaised,
    '--ts-elevation-overlay': inherited.config.elevationOverlay,
    '--ts-backdrop-blur': inherited.config.backdropBlur,
    '--ts-font-display': inherited.config.fontDisplay,
    '--ts-font-sans': inherited.config.fontSans,
  };

  for (const key of Object.keys(resolvedSemantic) as SemanticTokenKey[]) {
    vars[`--ts-${key}`] = resolvedSemantic[key];
  }

  Object.assign(vars, collectExtendedThemeVars(inherited));
  return vars;
}

export function applyThemeToDocument(
  themeOrId: ThemePresetId | ThemeDefinition | string,
  colorSchemePreference: ColorSchemePreference = 'light',
): void {
  if (typeof document === 'undefined') return;
  const theme = resolveThemeInheritance(themeOrId);
  const scheme = resolveColorScheme(colorSchemePreference);
  const root = document.documentElement;

  root.setAttribute('data-theme', theme.id);
  root.setAttribute('data-color-scheme', scheme);
  root.setAttribute('data-density', theme.config.density);
  root.classList.toggle('dark', scheme === 'dark');

  const vars = getThemeInlineStyleVars(theme, scheme);
  for (const [prop, val] of Object.entries(vars)) {
    root.style.setProperty(prop, val);
  }
}

export interface ThemeInitScriptOptions {
  storageKey?: string;
  defaultTheme?: ThemePresetId | string;
  defaultColorScheme?: ColorSchemePreference;
}

export function getThemeInitScript(options: ThemeInitScriptOptions = {}): string {
  const storageKey = JSON.stringify(options.storageKey ?? 'tessera-theme');
  const defaultTheme = JSON.stringify(options.defaultTheme ?? 'minimal');
  const defaultScheme = JSON.stringify(options.defaultColorScheme ?? 'system');

  return `(function(){try{var d=document.documentElement;var raw=localStorage.getItem(${storageKey});var p=raw?JSON.parse(raw):{};var t=p.theme||p.activeThemeId||${defaultTheme};var s=p.colorScheme||${defaultScheme};if(s==='system'){s=window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';}d.setAttribute('data-theme',t);d.setAttribute('data-color-scheme',s);if(s==='dark'){d.classList.add('dark');}else{d.classList.remove('dark');}}catch(e){}})();`;
}

export interface ThemeStudioPersistedState {
  schemaVersion: string;
  activeThemeId: string;
  colorScheme: ColorSchemePreference;
  customThemes: ThemeDefinition[];
  favorites: string[];
  versionsByThemeId: Record<string, ThemeVersionSnapshot[]>;
}

export const DEFAULT_PERSISTED_STUDIO_STATE: ThemeStudioPersistedState = {
  schemaVersion: THEME_SCHEMA_VERSION,
  activeThemeId: 'modern-light',
  colorScheme: 'light',
  customThemes: [],
  favorites: ['modern-light', 'modern-dark', 'editorial'],
  versionsByThemeId: {},
};

export interface ThemeStorageAdapter {
  load: () => ThemeStudioPersistedState;
  save: (state: ThemeStudioPersistedState) => void;
  clear: () => void;
}

export class MemoryThemeAdapter implements ThemeStorageAdapter {
  private state: ThemeStudioPersistedState;

  constructor(initial: ThemeStudioPersistedState = DEFAULT_PERSISTED_STUDIO_STATE) {
    this.state = structuredClone(initial);
  }

  load(): ThemeStudioPersistedState {
    return structuredClone(this.state);
  }

  save(state: ThemeStudioPersistedState): void {
    this.state = structuredClone(state);
  }

  clear(): void {
    this.state = structuredClone(DEFAULT_PERSISTED_STUDIO_STATE);
  }
}

export class LocalStorageThemeAdapter implements ThemeStorageAdapter {
  private readonly storageKey: string;
  private readonly fallback = new MemoryThemeAdapter();

  constructor(storageKey = 'tessera-theme-studio-v2') {
    this.storageKey = storageKey;
  }

  load(): ThemeStudioPersistedState {
    if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
      return this.fallback.load();
    }
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (!raw) return structuredClone(DEFAULT_PERSISTED_STUDIO_STATE);
      const parsedRaw = stripUnsafeKeys(JSON.parse(raw)) as Partial<ThemeStudioPersistedState>;
      const validCustomThemes: ThemeDefinition[] = [];
      for (const item of parsedRaw.customThemes ?? []) {
        try {
          validCustomThemes.push(migrateThemePayload(item).theme);
        } catch {
          // Skip invalid entries gracefully
        }
      }
      return {
        schemaVersion: THEME_SCHEMA_VERSION,
        activeThemeId:
          typeof parsedRaw.activeThemeId === 'string' &&
          /^[a-zA-Z0-9_-]+$/.test(parsedRaw.activeThemeId)
            ? parsedRaw.activeThemeId
            : DEFAULT_PERSISTED_STUDIO_STATE.activeThemeId,
        colorScheme:
          parsedRaw.colorScheme === 'light' ||
          parsedRaw.colorScheme === 'dark' ||
          parsedRaw.colorScheme === 'system'
            ? parsedRaw.colorScheme
            : 'light',
        customThemes: validCustomThemes,
        favorites: Array.isArray(parsedRaw.favorites)
          ? parsedRaw.favorites.filter((x): x is string => typeof x === 'string')
          : DEFAULT_PERSISTED_STUDIO_STATE.favorites,
        versionsByThemeId:
          parsedRaw.versionsByThemeId && typeof parsedRaw.versionsByThemeId === 'object'
            ? (stripUnsafeKeys(parsedRaw.versionsByThemeId) as Record<
                string,
                ThemeVersionSnapshot[]
              >)
            : {},
      };
    } catch {
      return structuredClone(DEFAULT_PERSISTED_STUDIO_STATE);
    }
  }

  save(state: ThemeStudioPersistedState): void {
    if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
      this.fallback.save(state);
      return;
    }
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(state));
      // Sync anti-FOUC bootstrap key
      window.localStorage.setItem(
        'tessera-theme',
        JSON.stringify({ theme: state.activeThemeId, colorScheme: state.colorScheme }),
      );
    } catch {
      this.fallback.save(state);
    }
  }

  clear(): void {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      try {
        window.localStorage.removeItem(this.storageKey);
        window.localStorage.removeItem('tessera-theme');
      } catch {
        // Ignore storage errors
      }
    }
    this.fallback.clear();
  }
}

export interface ThemeHistoryState<T = ThemeDefinition> {
  past: T[];
  present: T;
  future: T[];
}

export function createThemeHistory<T>(initial: T): ThemeHistoryState<T> {
  return { past: [], present: initial, future: [] };
}

export function pushThemeHistory<T>(
  history: ThemeHistoryState<T>,
  next: T,
  maxDepth = 40,
): ThemeHistoryState<T> {
  const nextPast = [...history.past, history.present].slice(-maxDepth);
  return {
    past: nextPast,
    present: next,
    future: [],
  };
}

export function undoThemeHistory<T>(history: ThemeHistoryState<T>): ThemeHistoryState<T> {
  if (history.past.length === 0) return history;
  const previous = history.past[history.past.length - 1]!;
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
  };
}

export function redoThemeHistory<T>(history: ThemeHistoryState<T>): ThemeHistoryState<T> {
  if (history.future.length === 0) return history;
  const [next, ...rest] = history.future;
  return {
    past: [...history.past, history.present],
    present: next!,
    future: rest,
  };
}
