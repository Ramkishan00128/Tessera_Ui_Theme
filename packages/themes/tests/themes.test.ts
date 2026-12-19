import { describe, expect, it } from 'vitest';
import { validateContrastPairs } from '@tessera-ui/tokens';
import {
  LocalStorageThemeAdapter,
  MemoryThemeAdapter,
  STUDIO_THEME_PRESETS,
  THEME_PRESETS,
  THEME_SCHEMA_VERSION,
  ThemeRegistry,
  applyThemeToDocument,
  createBrandTheme,
  createThemeHistory,
  exportThemeCssConfig,
  exportThemeJson,
  exportThemeTypeScript,
  extendTheme,
  generateCohesiveTheme,
  getThemeInitScript,
  importThemeJson,
  importThemeJsonDetailed,
  migrateThemePayload,
  pushThemeHistory,
  redoThemeHistory,
  resolveSemanticTokens,
  resolveThemeInheritance,
  serializeAllThemesCss,
  serializeThemeToCss,
  undoThemeHistory,
  validateThemeDefinition,
  type ThemePresetId,
} from '../src/index.ts';

describe('@tessera-ui/themes', () => {
  it('supports all 8 canonical presets plus all 14 Studio presets with WCAG AA contrast', () => {
    const expectedIds: ThemePresetId[] = [
      'minimal',
      'editorial',
      'soft',
      'futuristic',
      'glass',
      'luxury',
      'expressive',
      'high-contrast',
    ];
    expect(Object.keys(THEME_PRESETS)).toEqual(expectedIds);
    expect(Object.keys(STUDIO_THEME_PRESETS)).toHaveLength(14);

    for (const preset of [
      ...Object.values(THEME_PRESETS),
      ...Object.values(STUDIO_THEME_PRESETS),
    ]) {
      const css = serializeThemeToCss(preset);
      expect(css).toContain(`[data-theme="${preset.id}"]`);

      for (const scheme of ['light', 'dark'] as const) {
        const resolved = resolveSemanticTokens(preset, scheme);
        const audits = validateContrastPairs(resolved);
        for (const audit of audits) {
          expect(audit.passes, `${preset.id} (${scheme}): ${audit.pair} = ${audit.ratio}:1`).toBe(
            true,
          );
        }
      }
    }

    const all = serializeAllThemesCss();
    expect(all).toContain('@media (prefers-reduced-motion: reduce)');
    expect(all).toContain('@media (forced-colors: active)');
  });

  it('supports ThemeRegistry CRUD and cycle-safe inheritsFrom resolution', () => {
    const registry = new ThemeRegistry();
    const base = createBrandTheme({
      id: 'brand-parent',
      label: 'Brand Parent',
      hue: 210,
      chroma: 0.18,
    });
    registry.register(base);

    const child = extendTheme('minimal', {
      id: 'brand-child',
      label: 'Brand Child',
      inheritsFrom: 'brand-parent',
      config: { density: 'compact' },
    });
    registry.register(child);

    const resolved = resolveThemeInheritance(child, (id) => registry.get(id));
    expect(resolved.lightOverrides['accent-solid']).toBe(base.lightOverrides['accent-solid']);
    expect(resolved.config.density).toBe('compact');

    // Cycle guard should terminate cleanly without infinite recursion
    const cyclicA = { ...base, id: 'cycle-a', inheritsFrom: 'cycle-b' };
    const cyclicB = { ...base, id: 'cycle-b', inheritsFrom: 'cycle-a' };
    registry.register(cyclicA);
    registry.register(cyclicB);
    expect(() => resolveThemeInheritance('cycle-a', (id) => registry.get(id))).not.toThrow();

    expect(registry.unregister('brand-child')).toBe(true);
    expect(registry.has('brand-child')).toBe(false);
  });

  it('generates WCAG AA and AAA cohesive themes from seed colors', () => {
    const aa = generateCohesiveTheme({
      primaryColor: '#1d4ed8',
      secondaryColor: '#0f766e',
      direction: 'modern',
      mode: 'light',
      targetContrast: 'AA',
    });
    expect(aa.allPassing).toBe(true);
    expect(aa.theme.chartPalette).toHaveLength(5);

    const aaa = generateCohesiveTheme({
      primaryColor: 'oklch(0.42 0.18 290)',
      direction: 'luxury',
      mode: 'dark',
      targetContrast: 'AAA',
    });
    expect(aaa.allPassing).toBe(true);
    expect(() => generateCohesiveTheme({ primaryColor: 'not-a-color' })).toThrow();
  });

  it('extends, exports JSON/CSS/TS, validates, and migrates v1->v2 payloads safely', () => {
    const brand = createBrandTheme({
      id: 'cobalt-studio',
      label: 'Cobalt Studio',
      hue: 252,
      chroma: 0.21,
      neutral: 'obsidian',
    });
    const derived = extendTheme(brand, {
      config: { radiusControl: '1rem', density: 'spacious' },
      componentOverrides: {
        button: { radius: '9999px', activeScale: '0.96' },
      },
    });

    const json = exportThemeJson(derived);
    const imported = importThemeJson(json);
    expect(imported.id).toBe('cobalt-studio');
    expect(imported.version).toBe(THEME_SCHEMA_VERSION);
    expect(imported.componentOverrides?.button?.radius).toBe('9999px');

    const detailed = importThemeJsonDetailed(json);
    expect(detailed.validation.valid).toBe(true);

    expect(exportThemeCssConfig(derived)).toContain('--ts-comp-button-radius: 9999px');
    expect(exportThemeTypeScript(derived)).toContain('export const cobaltStudioTheme');

    // v1 migration (missing version / version 1.0.0)
    const v1 = JSON.parse(JSON.stringify(THEME_PRESETS.minimal));
    v1.version = '1.0.0';
    const migrated = migrateThemePayload(v1);
    expect(migrated.migratedFrom).toBe('1.0.0');
    expect(migrated.theme.version).toBe(THEME_SCHEMA_VERSION);

    // Unsafe CSS or disallowed font domain should fail validation
    const unsafeFontResult = validateThemeDefinition({
      ...derived,
      typography: { externalFontUrl: 'http://evil.example.com/font.css' },
    });
    expect(unsafeFontResult.valid).toBe(false);
    expect(() =>
      importThemeJson(
        JSON.stringify({
          id: 'bad-css',
          label: 'Bad',
          direction: 'Test',
          config: derived.config,
          lightOverrides: { 'accent-solid': 'expression(alert(1))' },
        }),
      ),
    ).toThrow();
  });

  it('persists custom themes with storage adapters and supports undo/redo history', () => {
    const memory = new MemoryThemeAdapter();
    const initial = memory.load();
    const custom = createBrandTheme({ id: 'stored-theme', label: 'Stored Theme', hue: 145 });
    memory.save({
      ...initial,
      activeThemeId: custom.id,
      customThemes: [custom],
    });
    expect(memory.load().customThemes).toHaveLength(1);

    const ls = new LocalStorageThemeAdapter('test-studio-adapter');
    ls.save({
      ...initial,
      activeThemeId: custom.id,
      customThemes: [custom],
    });
    expect(ls.load().activeThemeId).toBe('stored-theme');
    ls.clear();

    let history = createThemeHistory(custom);
    const edited = extendTheme(custom, { label: 'Edited Theme' });
    history = pushThemeHistory(history, edited);
    expect(history.present.label).toBe('Edited Theme');
    history = undoThemeHistory(history);
    expect(history.present.label).toBe('Stored Theme');
    history = redoThemeHistory(history);
    expect(history.present.label).toBe('Edited Theme');
  });

  it('applies theme, color scheme, and CSS custom properties to documentElement', () => {
    applyThemeToDocument('futuristic', 'dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('futuristic');
    expect(document.documentElement.getAttribute('data-color-scheme')).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.style.getPropertyValue('--ts-accent-solid')).toContain(
      'oklch(',
    );
  });

  it('generates a compact SSR anti-FOUC inline script', () => {
    const script = getThemeInitScript({ defaultTheme: 'luxury', defaultColorScheme: 'system' });
    expect(script).toContain('"luxury"');
    expect(script.length).toBeLessThan(450);
  });
});
