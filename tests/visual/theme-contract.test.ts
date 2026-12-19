import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  THEME_PRESETS,
  resolveSemanticTokens,
  serializeAllThemesCss,
  serializeThemeToCss,
  type ThemePresetId,
} from '@tessera-ui/themes';
import {
  generateCssVariables,
  generateTailwindThemeCss,
  getFullTokenCatalog,
  validateContrastPairs,
} from '@tessera-ui/tokens';

const EXPECTED_DIRECTIONS: ThemePresetId[] = [
  'minimal',
  'editorial',
  'soft',
  'futuristic',
  'glass',
  'luxury',
  'expressive',
  'high-contrast',
];

describe('Visual & CSS Theme Contract Tests', () => {
  it('defines all 17 design foundations in CSS custom properties and DTCG catalog', () => {
    const css = generateCssVariables();
    const catalog = getFullTokenCatalog();
    expect(Object.keys(catalog)).toEqual(
      expect.arrayContaining([
        'typography',
        'spacing',
        'radius',
        'borders',
        'shadows',
        'elevation',
        'zIndex',
        'breakpoints',
        'motion',
        'focusRing',
        'componentDimensions',
        'semanticLight',
        'semanticDark',
      ]),
    );

    const requiredTokens = [
      '--ts-bg-canvas',
      '--ts-bg-surface',
      '--ts-bg-glass',
      '--ts-ink-primary',
      '--ts-ink-secondary',
      '--ts-border-subtle',
      '--ts-border-default',
      '--ts-border-glass',
      '--ts-focus-ring',
      '--ts-focus-ring-shadow',
      '--ts-accent-solid',
      '--ts-density-scale',
      '--ts-radius-control',
      '--ts-radius-surface',
      '--ts-text-display-2xl',
      '--ts-text-numeric',
      '--ts-z-modal',
      '--ts-breakpoint-lg',
    ];
    for (const token of requiredTokens) {
      expect(css).toContain(token);
    }

    expect(css).toContain('clamp(');
    const tw = generateTailwindThemeCss();
    expect(tw).toContain('@theme inline');
  });

  it('includes all 7 visual directions + high-contrast with reduced-motion & forced-colors safeguards', () => {
    expect(Object.keys(THEME_PRESETS)).toEqual(expect.arrayContaining(EXPECTED_DIRECTIONS));
    const allCss = serializeAllThemesCss();

    for (const presetId of EXPECTED_DIRECTIONS) {
      expect(allCss).toContain(`[data-theme="${presetId}"]`);
      const css = serializeThemeToCss(THEME_PRESETS[presetId]);
      expect(css).toMatchSnapshot(`theme-css-${presetId}`);
    }

    expect(allCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(allCss).toContain('@media (forced-colors: active)');
  });

  it('enforces WCAG AA contrast baselines across all 8 presets in both light and dark modes', () => {
    for (const presetId of EXPECTED_DIRECTIONS) {
      for (const scheme of ['light', 'dark'] as const) {
        const resolved = resolveSemanticTokens(presetId, scheme);
        const audits = validateContrastPairs(resolved);
        const failed = audits.filter((a) => !a.passes);
        expect(failed, `${presetId} (${scheme}) failed contrast`).toEqual([]);
      }
    }
  });

  it('contains zero hardcoded colors inside packages/components/src', () => {
    const componentsDir = path.resolve(process.cwd(), 'packages/components/src');
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else files.push(full);
      }
    };
    walk(componentsDir);

    const hardcodedColorRegex = /(#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\()/;
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      expect(content, `Hardcoded color found in ${file}`).not.toMatch(hardcodedColorRegex);
    }
  });

  it('keeps component standalone CSS typography, surfaces, and focus rings aligned with tokens', () => {
    const componentCssPath = path.resolve(process.cwd(), 'packages/components/src/styles.css');
    const componentCss = fs.readFileSync(componentCssPath, 'utf8');
    expect(componentCss).toContain('@layer tessera.components');
    expect(componentCss).toContain('.ts-button');
    expect(componentCss).toContain('.ts-card--glass');
    expect(componentCss).toContain('.ts-badge--success');
    expect(componentCss).toContain('.ts-text--display');
    expect(componentCss).toContain('.ts-text--numeric');
    expect(componentCss).toContain('font-variant-numeric: tabular-nums');
    expect(componentCss).toContain('var(--ts-focus-ring)');
  });
});
