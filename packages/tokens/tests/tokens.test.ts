import { describe, expect, it } from 'vitest';
import {
  BREAKPOINT_TOKENS,
  DARK_SEMANTIC_TOKENS,
  ELEVATION_TOKENS,
  FOCUS_RING_TOKENS,
  LIGHT_SEMANTIC_TOKENS,
  NEUTRAL_PALETTES,
  SHADOW_TOKENS,
  Z_INDEX_TOKENS,
  buildAccentRamp,
  contrastRatio,
  formatColor,
  formatHex,
  formatHsl,
  formatOklch,
  formatRgb,
  generateColorHarmonies,
  generateCssVariables,
  generateDtcgJson,
  generateTailwindThemeCss,
  generateTonalScale,
  getFullTokenCatalog,
  meetsWcagAA,
  parseAnyColor,
  parseOklch,
  suggestAccessibleColor,
  validateContrastPairs,
} from '../src/index.ts';

describe('@tessera-ui/tokens', () => {
  it('passes WCAG AA contrast checks on all light and dark semantic pairings', () => {
    for (const result of validateContrastPairs(LIGHT_SEMANTIC_TOKENS)) {
      expect(result.passes, `${result.pair} (${result.ratio}:1)`).toBe(true);
    }
    for (const result of validateContrastPairs(DARK_SEMANTIC_TOKENS)) {
      expect(result.passes, `${result.pair} (${result.ratio}:1)`).toBe(true);
    }
  });

  it('computes accurate OKLCH contrast ratios and dynamic accent ramps', () => {
    const black = parseOklch('oklch(0 0 0)')!;
    const white = parseOklch('oklch(1 0 0)')!;
    expect(contrastRatio(black, white)).toBeGreaterThan(20.9);
    expect(meetsWcagAA(black, white)).toBe(true);

    const ramp = buildAccentRamp(220, 0.18);
    expect(ramp.solid).toContain('oklch(');
    expect(NEUTRAL_PALETTES.obsidian.hue).toBe(268);
  });

  it('supports HEX, RGB, HSL, and OKLCH conversions, harmonies, tonal scales, and contrast repair', () => {
    const parsedHex = parseAnyColor('#2563eb');
    expect(parsedHex).not.toBeNull();
    expect(formatHex(parsedHex!)).toBe('#2563eb');
    expect(formatRgb(parsedHex!)).toMatch(/^rgb\(/);
    expect(formatHsl(parsedHex!)).toMatch(/^hsl\(/);
    expect(formatOklch(parsedHex!)).toMatch(/^oklch\(/);

    const reparsedRgb = parseAnyColor(formatColor(parsedHex!, 'rgb'));
    const reparsedHsl = parseAnyColor(formatColor(parsedHex!, 'hsl'));
    expect(reparsedRgb).not.toBeNull();
    expect(reparsedHsl).not.toBeNull();
    expect(Math.abs(reparsedHsl!.h - parsedHex!.h)).toBeLessThan(3);

    const scale = generateTonalScale(parsedHex!);
    expect(Object.keys(scale)).toEqual([
      '50',
      '100',
      '200',
      '300',
      '400',
      '500',
      '600',
      '700',
      '800',
      '900',
      '950',
    ]);

    const harmonies = generateColorHarmonies(parsedHex!);
    expect(harmonies.complementary).toMatch(/^oklch\(/);
    expect(harmonies.analogous).toHaveLength(2);
    expect(harmonies.triadic).toHaveLength(2);
    expect(harmonies.splitComplementary).toHaveLength(2);

    const lightBg = { l: 0.96, c: 0.01, h: 250 };
    const lowContrastFg = { l: 0.8, c: 0.08, h: 250 };
    const repaired = suggestAccessibleColor(lowContrastFg, lightBg, 4.5);
    expect(repaired.ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('exposes all 17 foundation categories and generates CSS/Tailwind/DTCG', () => {
    const catalog = getFullTokenCatalog();
    expect(Object.keys(catalog.zIndex)).toEqual(Object.keys(Z_INDEX_TOKENS));
    expect(Object.keys(catalog.breakpoints)).toEqual(Object.keys(BREAKPOINT_TOKENS));
    expect(Object.keys(catalog.shadows)).toEqual(Object.keys(SHADOW_TOKENS));
    expect(Object.keys(catalog.elevation)).toEqual(Object.keys(ELEVATION_TOKENS));
    expect(Object.keys(catalog.focusRing)).toEqual(Object.keys(FOCUS_RING_TOKENS));

    const css = generateCssVariables();
    expect(css).toContain('--ts-z-modal: 400;');
    expect(css).toContain('--ts-breakpoint-2xl: 1440px;');
    expect(css).toContain('--ts-text-display-2xl: clamp(');
    expect(css).toContain('--ts-focus-ring-shadow:');
    expect(css).toContain('--ts-chart-1:');
    expect(css).toContain('--ts-secondary-solid:');

    const tw = generateTailwindThemeCss();
    expect(tw).toContain('@theme inline');
    expect(tw).toContain('--color-accent: var(--ts-accent-solid);');

    const dtcg = generateDtcgJson();
    expect(dtcg).toHaveProperty('semantic.light.accent-solid.$type', 'color');
    expect(dtcg).toHaveProperty('zIndex.z-modal.$type', 'number');
  });
});
