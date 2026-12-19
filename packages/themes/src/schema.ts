import { z } from 'zod';
import type { ContrastAuditResult, SemanticTokenMap } from '@tessera-ui/tokens';

export const THEME_SCHEMA_VERSION = '2.0.0' as const;

export type ThemePresetId =
  | 'minimal'
  | 'editorial'
  | 'soft'
  | 'futuristic'
  | 'glass'
  | 'luxury'
  | 'expressive'
  | 'high-contrast';

export type StudioPresetId =
  | 'modern-light'
  | 'modern-dark'
  | 'midnight'
  | 'aurora'
  | 'obsidian'
  | 'minimal'
  | 'editorial'
  | 'glass'
  | 'luxury'
  | 'neon'
  | 'ocean'
  | 'forest'
  | 'sunset'
  | 'high-contrast';

export type ColorSchemePreference = 'light' | 'dark' | 'system';

export type MotionIntensityLevel = 'none' | 'subtle' | 'normal' | 'expressive';

export type ComponentThemeTarget =
  | 'button'
  | 'input'
  | 'card'
  | 'dialog'
  | 'dropdown'
  | 'tooltip'
  | 'navigation'
  | 'table'
  | 'dataGrid'
  | 'chart'
  | 'advanced';

export interface ComponentThemeOverride {
  background?: string;
  foreground?: string;
  border?: string;
  radius?: string;
  shadow?: string;
  paddingX?: string;
  paddingY?: string;
  fontSize?: string;
  fontWeight?: string;
  hoverBackground?: string;
  activeScale?: string;
  animationPreset?: 'instant' | 'subtle' | 'smooth' | 'expressive' | 'spring' | 'cinematic';
}

export interface ThemeTypographyConfig {
  fontDisplay?: string;
  fontSans?: string;
  fontMono?: string;
  displayScale?: number;
  headingScale?: number;
  bodyScale?: number;
  lineHeightScale?: number;
  letterSpacingOffset?: string;
  weightRegular?: string;
  weightMedium?: string;
  weightSemibold?: string;
  weightBold?: string;
  externalFontUrl?: string;
}

export interface ThemeLayoutShapeConfig {
  radiusBadge?: string;
  outlineWidth?: string;
  shadowIntensity?: number;
  shadowBlur?: number;
  overlayOpacity?: number;
  spacingScale?: number;
  containerMaxWidth?: string;
  sectionGap?: string;
}

export interface ThemeMotionConfig {
  intensity?: MotionIntensityLevel;
  preset?: 'instant' | 'subtle' | 'smooth' | 'expressive' | 'spring' | 'cinematic';
  durationScale?: number;
  durationBase?: number;
  easing?:
    'linear' | 'easeOut' | 'easeInOut' | 'expoOut' | 'snappySpring' | 'gentleSpring' | 'cinematic';
  stiffness?: number;
  damping?: number;
  hoverIntensity?: number;
  pressScale?: number;
  entranceBehavior?: 'fade' | 'slide' | 'scale' | 'none';
  exitBehavior?: 'fade' | 'scale' | 'none';
  scrollAnimations?: boolean;
  reducedMotion?: 'user' | 'always' | 'never';
  componentPresets?: Partial<
    Record<
      ComponentThemeTarget,
      'instant' | 'subtle' | 'smooth' | 'expressive' | 'spring' | 'cinematic'
    >
  >;
}

export interface ThemeTokensConfig {
  radiusControl: string;
  radiusSurface: string;
  borderWidth: string;
  elevationRaised: string;
  elevationOverlay: string;
  backdropBlur: string;
  fontDisplay: string;
  fontSans: string;
  density: 'compact' | 'comfortable' | 'spacious';
}

export interface ThemeVersionSnapshot {
  versionId: string;
  timestamp: string;
  label: string;
  note?: string;
  theme: ThemeDefinition;
}

export interface ThemeDefinition {
  id: string;
  version?: string;
  label: string;
  direction: string;
  description: string;
  author?: string;
  tags?: string[];
  favorite?: boolean;
  builtIn?: boolean;
  inheritsFrom?: string;
  createdAt?: string;
  updatedAt?: string;
  defaultColorScheme: 'light' | 'dark';
  config: ThemeTokensConfig;
  lightOverrides: Partial<SemanticTokenMap>;
  darkOverrides: Partial<SemanticTokenMap>;
  typography?: ThemeTypographyConfig;
  layoutShape?: ThemeLayoutShapeConfig;
  motion?: ThemeMotionConfig;
  chartPalette?: [string, string, string, string, string];
  componentOverrides?: Partial<Record<ComponentThemeTarget, ComponentThemeOverride>>;
  customVars?: Record<string, string>;
}

const ALLOWED_FONT_HOSTS = new Set(['fonts.googleapis.com', 'fonts.bunny.net', 'use.typekit.net']);

export function isSafeExternalFontUrl(raw: string): boolean {
  if (!raw.trim()) return true;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' && ALLOWED_FONT_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export function isSafeCssValue(val: string): boolean {
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001F\u007F{};]/.test(val)) return false;
  const lower = val.toLowerCase().replace(/\s+/g, '');
  return (
    !lower.includes('javascript:') &&
    !lower.includes('vbscript:') &&
    !lower.includes('data:text/html') &&
    !lower.includes('expression(') &&
    !lower.includes('<script') &&
    !lower.includes('url(') &&
    !lower.includes('@import') &&
    !lower.includes('-moz-binding') &&
    !lower.includes('behavior:')
  );
}

const SafeCssStringSchema = z
  .string()
  .max(300)
  .refine(isSafeCssValue, { message: 'Unsafe CSS expression detected.' });

export const ComponentThemeOverrideSchema = z
  .object({
    background: SafeCssStringSchema.optional(),
    foreground: SafeCssStringSchema.optional(),
    border: SafeCssStringSchema.optional(),
    radius: SafeCssStringSchema.optional(),
    shadow: SafeCssStringSchema.optional(),
    paddingX: SafeCssStringSchema.optional(),
    paddingY: SafeCssStringSchema.optional(),
    fontSize: SafeCssStringSchema.optional(),
    fontWeight: SafeCssStringSchema.optional(),
    hoverBackground: SafeCssStringSchema.optional(),
    activeScale: SafeCssStringSchema.optional(),
    animationPreset: z
      .enum(['instant', 'subtle', 'smooth', 'expressive', 'spring', 'cinematic'])
      .optional(),
  })
  .strict();

export const ThemeTypographySchema = z
  .object({
    fontDisplay: SafeCssStringSchema.optional(),
    fontSans: SafeCssStringSchema.optional(),
    fontMono: SafeCssStringSchema.optional(),
    displayScale: z.number().min(0.6).max(2).optional(),
    headingScale: z.number().min(0.6).max(2).optional(),
    bodyScale: z.number().min(0.75).max(1.5).optional(),
    lineHeightScale: z.number().min(0.8).max(1.6).optional(),
    letterSpacingOffset: SafeCssStringSchema.optional(),
    weightRegular: SafeCssStringSchema.optional(),
    weightMedium: SafeCssStringSchema.optional(),
    weightSemibold: SafeCssStringSchema.optional(),
    weightBold: SafeCssStringSchema.optional(),
    externalFontUrl: z
      .string()
      .max(400)
      .refine(isSafeExternalFontUrl, {
        message: 'External font URL must use https:// from an allowed font provider.',
      })
      .optional(),
  })
  .strict();

export const ThemeLayoutShapeSchema = z
  .object({
    radiusBadge: SafeCssStringSchema.optional(),
    outlineWidth: SafeCssStringSchema.optional(),
    shadowIntensity: z.number().min(0).max(2.5).optional(),
    shadowBlur: z.number().min(0).max(2.5).optional(),
    overlayOpacity: z.number().min(0.1).max(0.95).optional(),
    spacingScale: z.number().min(0.7).max(1.6).optional(),
    containerMaxWidth: SafeCssStringSchema.optional(),
    sectionGap: SafeCssStringSchema.optional(),
  })
  .strict();

export const ThemeMotionSchema = z
  .object({
    intensity: z.enum(['none', 'subtle', 'normal', 'expressive']).optional(),
    preset: z.enum(['instant', 'subtle', 'smooth', 'expressive', 'spring', 'cinematic']).optional(),
    durationScale: z.number().min(0).max(3).optional(),
    durationBase: z.number().min(0).max(2000).optional(),
    easing: z
      .enum([
        'linear',
        'easeOut',
        'easeInOut',
        'expoOut',
        'snappySpring',
        'gentleSpring',
        'cinematic',
      ])
      .optional(),
    stiffness: z.number().min(40).max(1200).optional(),
    damping: z.number().min(4).max(100).optional(),
    hoverIntensity: z.number().min(0).max(2).optional(),
    pressScale: z.number().min(0.85).max(1).optional(),
    entranceBehavior: z.enum(['fade', 'slide', 'scale', 'none']).optional(),
    exitBehavior: z.enum(['fade', 'scale', 'none']).optional(),
    scrollAnimations: z.boolean().optional(),
    reducedMotion: z.enum(['user', 'always', 'never']).optional(),
    componentPresets: z
      .partialRecord(
        z.enum([
          'button',
          'input',
          'card',
          'dialog',
          'dropdown',
          'tooltip',
          'navigation',
          'table',
          'dataGrid',
          'chart',
          'advanced',
        ]),
        z.enum(['instant', 'subtle', 'smooth', 'expressive', 'spring', 'cinematic']),
      )
      .optional(),
  })
  .strict();

export const ThemeDefinitionSchema = z.object({
  id: z
    .string()
    .min(1)
    .max(80)
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      'Theme ID may only contain letters, numbers, hyphens, and underscores.',
    ),
  version: z.string().min(1).max(24).optional(),
  label: z.string().min(1).max(100),
  direction: z.string().min(1).max(100),
  description: z.string().max(500).default(''),
  author: z.string().max(100).optional(),
  tags: z.array(z.string().max(32)).max(12).optional(),
  favorite: z.boolean().optional(),
  builtIn: z.boolean().optional(),
  inheritsFrom: z.string().max(80).optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  defaultColorScheme: z.enum(['light', 'dark']).default('light'),
  config: z.object({
    radiusControl: SafeCssStringSchema,
    radiusSurface: SafeCssStringSchema,
    borderWidth: SafeCssStringSchema,
    elevationRaised: SafeCssStringSchema,
    elevationOverlay: SafeCssStringSchema,
    backdropBlur: SafeCssStringSchema,
    fontDisplay: SafeCssStringSchema,
    fontSans: SafeCssStringSchema,
    density: z.enum(['compact', 'comfortable', 'spacious']),
  }),
  lightOverrides: z.record(z.string(), SafeCssStringSchema).default({}),
  darkOverrides: z.record(z.string(), SafeCssStringSchema).default({}),
  typography: ThemeTypographySchema.optional(),
  layoutShape: ThemeLayoutShapeSchema.optional(),
  motion: ThemeMotionSchema.optional(),
  chartPalette: z
    .tuple([
      SafeCssStringSchema,
      SafeCssStringSchema,
      SafeCssStringSchema,
      SafeCssStringSchema,
      SafeCssStringSchema,
    ])
    .optional(),
  componentOverrides: z
    .partialRecord(
      z.enum([
        'button',
        'input',
        'card',
        'dialog',
        'dropdown',
        'tooltip',
        'navigation',
        'table',
        'dataGrid',
        'chart',
        'advanced',
      ]),
      ComponentThemeOverrideSchema,
    )
    .optional(),
  customVars: z.record(z.string(), SafeCssStringSchema).optional(),
});

export interface ThemeValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  migratedFrom?: string;
  lightContrast: ContrastAuditResult[];
  darkContrast: ContrastAuditResult[];
}
