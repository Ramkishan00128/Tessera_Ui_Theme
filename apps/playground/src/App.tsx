import { useEffect, useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Code,
  Heading,
  Numeric,
  Stack,
  Text,
} from '@tessera-ui/components';
import { TesseraProvider, ThemeScope, type Density } from '@tessera-ui/core';
import { CheckIcon, MoonIcon, SlidersIcon, SunIcon, TesseraMarkIcon } from '@tessera-ui/icons';
import { TesseraMotionProvider } from '@tessera-ui/motion';
import {
  THEME_PRESETS,
  applyThemeToDocument,
  createBrandTheme,
  exportThemeJson,
  extendTheme,
  getThemeInlineStyleVars,
  importThemeJson,
  resolveColorScheme,
  resolveSemanticTokens,
  serializeThemeToCss,
  subscribeSystemColorScheme,
  type ColorSchemePreference,
  type ThemeDefinition,
  type ThemePresetId,
} from '@tessera-ui/themes';
import { NEUTRAL_PALETTES, validateContrastPairs, type NeutralPaletteId } from '@tessera-ui/tokens';

const PRESET_IDS = Object.keys(THEME_PRESETS) as ThemePresetId[];
const NEUTRAL_IDS = Object.keys(NEUTRAL_PALETTES) as NeutralPaletteId[];
const RADIUS_CHOICES = [
  { label: '0px', value: 'var(--ts-radius-none)' },
  { label: 'xs', value: 'var(--ts-radius-xs)' },
  { label: 'sm', value: 'var(--ts-radius-sm)' },
  { label: 'md', value: 'var(--ts-radius-md)' },
  { label: 'lg', value: 'var(--ts-radius-lg)' },
  { label: 'full', value: 'var(--ts-radius-full)' },
] as const;

export function App() {
  const [presetId, setPresetId] = useState<ThemePresetId>('minimal');
  const [schemePreference, setSchemePreference] = useState<ColorSchemePreference>('light');
  const [systemScheme, setSystemScheme] = useState<'light' | 'dark'>(() =>
    resolveColorScheme('system'),
  );
  const [density, setDensity] = useState<Density>('comfortable');

  const [brandCustomized, setBrandCustomized] = useState(false);
  const [brandHue, setBrandHue] = useState(258);
  const [brandChroma, setBrandChroma] = useState(0.2);
  const [neutralId, setNeutralId] = useState<NeutralPaletteId>('slate');
  const [radiusOverride, setRadiusOverride] = useState<string | null>(null);
  const [borderOverride, setBorderOverride] = useState<'1px' | '2px' | null>(null);
  const [blurOverride, setBlurOverride] = useState<string | null>(null);
  const [importedTheme, setImportedTheme] = useState<ThemeDefinition | null>(null);

  const [showStudioIo, setShowStudioIo] = useState(false);
  const [importDraft, setImportDraft] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [copiedKind, setCopiedKind] = useState<'json' | 'css' | null>(null);
  const [buttonLoading, setButtonLoading] = useState(false);

  useEffect(() => {
    return subscribeSystemColorScheme((next) => {
      setSystemScheme(next);
    });
  }, []);

  const effectiveScheme: 'light' | 'dark' =
    schemePreference === 'system' ? systemScheme : schemePreference;

  const activeTheme = useMemo<ThemeDefinition>(() => {
    const base = importedTheme
      ? importedTheme
      : brandCustomized
        ? createBrandTheme({
            id: `${presetId}-custom`,
            label: `${THEME_PRESETS[presetId].label} Custom`,
            hue: brandHue,
            chroma: brandChroma,
            neutral: neutralId,
            base: presetId,
          })
        : THEME_PRESETS[presetId];

    return extendTheme(base, {
      config: {
        radiusControl: radiusOverride ?? base.config.radiusControl,
        borderWidth: borderOverride ?? base.config.borderWidth,
        backdropBlur: blurOverride ?? base.config.backdropBlur,
        density,
      },
    });
  }, [
    blurOverride,
    borderOverride,
    brandChroma,
    brandCustomized,
    brandHue,
    density,
    importedTheme,
    neutralId,
    presetId,
    radiusOverride,
  ]);

  const inlineVars = useMemo(
    () => getThemeInlineStyleVars(activeTheme, effectiveScheme),
    [activeTheme, effectiveScheme],
  );

  const resolvedTokens = useMemo(
    () => resolveSemanticTokens(activeTheme, effectiveScheme),
    [activeTheme, effectiveScheme],
  );

  const contrastAudits = useMemo(() => validateContrastPairs(resolvedTokens), [resolvedTokens]);
  const passingCount = contrastAudits.filter((a) => a.passes).length;

  const exportedJson = useMemo(() => exportThemeJson(activeTheme), [activeTheme]);
  const generatedCss = useMemo(() => serializeThemeToCss(activeTheme), [activeTheme]);

  useEffect(() => {
    applyThemeToDocument(activeTheme, effectiveScheme);
  }, [activeTheme, effectiveScheme]);

  const selectPreset = (nextId: ThemePresetId) => {
    setPresetId(nextId);
    setImportedTheme(null);
    setBrandCustomized(false);
    setRadiusOverride(null);
    setBorderOverride(null);
    setBlurOverride(null);
    const preset = THEME_PRESETS[nextId];
    setDensity(preset.config.density);
    setSchemePreference(preset.defaultColorScheme);
  };

  const resetAll = () => {
    selectPreset('minimal');
    setBrandHue(258);
    setBrandChroma(0.2);
    setNeutralId('slate');
    setImportError(null);
  };

  const handleCopy = async (kind: 'json' | 'css', content: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(content);
      setCopiedKind(kind);
      window.setTimeout(() => setCopiedKind(null), 1600);
    }
  };

  const handleImport = () => {
    try {
      const parsed = importThemeJson(importDraft);
      setImportedTheme(parsed);
      setImportError(null);
      setSchemePreference(parsed.defaultColorScheme);
      setDensity(parsed.config.density);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Invalid theme JSON payload.');
    }
  };

  const surfaceVariant = activeTheme.config.backdropBlur !== '0px' ? 'glass' : 'default';

  return (
    <TesseraProvider
      theme={activeTheme.id}
      colorScheme={effectiveScheme}
      density={density}
      tokens={inlineVars}
    >
      <TesseraMotionProvider>
        <div className="pg-shell">
          <header className="pg-header">
            <div className="pg-header-inner">
              <div className="pg-brand">
                <TesseraMarkIcon size={22} />
                <div>
                  <Heading level={3} style={{ fontSize: '1rem' }}>
                    Tessera Design System &amp; Theme Studio
                  </Heading>
                  <Text role="caption">
                    {activeTheme.direction} · {effectiveScheme} mode · {passingCount}/
                    {contrastAudits.length} WCAG AA checks passing
                  </Text>
                </div>
              </div>

              <div className="pg-controls-row">
                {(['light', 'dark', 'system'] as ColorSchemePreference[]).map((pref) => (
                  <Button
                    key={pref}
                    size="sm"
                    variant={schemePreference === pref ? 'solid' : 'outline'}
                    onClick={() => setSchemePreference(pref)}
                  >
                    {pref === 'light' && <SunIcon size={14} />}
                    {pref === 'dark' && <MoonIcon size={14} />}
                    {pref === 'system' && <SlidersIcon size={14} />}
                    <span>{pref === 'system' ? `System (${systemScheme})` : pref}</span>
                  </Button>
                ))}
                <Button size="sm" variant="secondary" onClick={() => setShowStudioIo((s) => !s)}>
                  {showStudioIo ? 'Hide Export / Import' : 'Export / Import'}
                </Button>
                <Button size="sm" variant="ghost" onClick={resetAll}>
                  Reset
                </Button>
              </div>
            </div>
          </header>

          <div className="pg-workspace">
            <aside className="pg-sidebar" aria-label="Theme token controls">
              <section className="pg-panel">
                <Stack gap="sm">
                  <Text role="label" size="sm">
                    Visual Directions (7 + High Contrast)
                  </Text>
                  <div className="pg-preset-grid">
                    {PRESET_IDS.map((id) => {
                      const def = THEME_PRESETS[id];
                      const active = !importedTheme && presetId === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => selectPreset(id)}
                          aria-pressed={active}
                          className={`pg-preset-btn ${active ? 'pg-preset-btn--active' : ''}`}
                        >
                          <span>{def.label}</span>
                          <Text role="caption">{def.defaultColorScheme}</Text>
                        </button>
                      );
                    })}
                  </div>
                </Stack>
              </section>

              <section className="pg-panel">
                <Stack gap="md">
                  <Text role="label" size="sm">
                    Live Token Overrides
                  </Text>

                  <div className="pg-field">
                    <div className="pg-field-header">
                      <label htmlFor="pg-hue" className="ts-text ts-text--label ts-text--label-sm">
                        Accent Hue
                      </label>
                      <Numeric size="sm">{brandHue}°</Numeric>
                    </div>
                    <input
                      id="pg-hue"
                      type="range"
                      min={0}
                      max={360}
                      step={1}
                      value={brandHue}
                      className="pg-range"
                      onChange={(e) => {
                        setBrandHue(Number(e.target.value));
                        setBrandCustomized(true);
                        setImportedTheme(null);
                      }}
                    />
                  </div>

                  <div className="pg-field">
                    <div className="pg-field-header">
                      <label
                        htmlFor="pg-chroma"
                        className="ts-text ts-text--label ts-text--label-sm"
                      >
                        Accent Chroma
                      </label>
                      <Numeric size="sm">{brandChroma.toFixed(2)}</Numeric>
                    </div>
                    <input
                      id="pg-chroma"
                      type="range"
                      min={0.04}
                      max={0.28}
                      step={0.01}
                      value={brandChroma}
                      className="pg-range"
                      onChange={(e) => {
                        setBrandChroma(Number(e.target.value));
                        setBrandCustomized(true);
                        setImportedTheme(null);
                      }}
                    />
                  </div>

                  <div className="pg-field">
                    <Text role="label" size="sm">
                      Neutral Temperature
                    </Text>
                    <div className="pg-pill-row">
                      {NEUTRAL_IDS.map((id) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setNeutralId(id);
                            setBrandCustomized(true);
                            setImportedTheme(null);
                          }}
                          className={`pg-chip-btn ${
                            brandCustomized && neutralId === id ? 'pg-chip-btn--active' : ''
                          }`}
                        >
                          {id}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pg-field">
                    <Text role="label" size="sm">
                      Control Radius
                    </Text>
                    <div className="pg-pill-row">
                      {RADIUS_CHOICES.map((r) => (
                        <button
                          key={r.label}
                          type="button"
                          onClick={() => setRadiusOverride(r.value)}
                          className={`pg-chip-btn ${
                            activeTheme.config.radiusControl === r.value
                              ? 'pg-chip-btn--active'
                              : ''
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pg-field">
                    <Text role="label" size="sm">
                      Border Weight &amp; Glass Blur
                    </Text>
                    <div className="pg-pill-row">
                      {(['1px', '2px'] as const).map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setBorderOverride(w)}
                          className={`pg-chip-btn ${
                            activeTheme.config.borderWidth === w ? 'pg-chip-btn--active' : ''
                          }`}
                        >
                          {w} border
                        </button>
                      ))}
                      {(['0px', '16px'] as const).map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setBlurOverride(b)}
                          className={`pg-chip-btn ${
                            activeTheme.config.backdropBlur === b ? 'pg-chip-btn--active' : ''
                          }`}
                        >
                          blur {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pg-field">
                    <Text role="label" size="sm">
                      Component Density
                    </Text>
                    <div className="pg-pill-row">
                      {(['compact', 'comfortable', 'spacious'] as Density[]).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setDensity(d)}
                          className={`pg-chip-btn ${density === d ? 'pg-chip-btn--active' : ''}`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                </Stack>
              </section>
            </aside>

            <main className="pg-canvas">
              {showStudioIo && (
                <Card surface={surfaceVariant}>
                  <CardHeader>
                    <CardTitle>Theme JSON &amp; CSS Custom Properties</CardTitle>
                    <CardDescription>
                      Export active tokens as schema-validated JSON or CSS rules, or paste a theme
                      JSON payload to import live.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="pg-grid-2">
                      <Stack gap="sm">
                        <div className="pg-field-header">
                          <Text role="label" size="sm">
                            Exported CSS ({activeTheme.id})
                          </Text>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCopy('css', generatedCss)}
                          >
                            {copiedKind === 'css' && <CheckIcon size={14} />}
                            {copiedKind === 'css' ? 'Copied CSS' : 'Copy CSS'}
                          </Button>
                        </div>
                        <pre className="pg-pre">{generatedCss}</pre>
                      </Stack>

                      <Stack gap="sm">
                        <div className="pg-field-header">
                          <Text role="label" size="sm">
                            Import / Export Theme JSON
                          </Text>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setImportDraft(exportedJson);
                              void handleCopy('json', exportedJson);
                            }}
                          >
                            {copiedKind === 'json' && <CheckIcon size={14} />}
                            {copiedKind === 'json' ? 'Copied JSON' : 'Copy & Load JSON'}
                          </Button>
                        </div>
                        <textarea
                          aria-label="Theme JSON payload"
                          className="pg-textarea"
                          placeholder="Paste exported Tessera theme JSON here..."
                          value={importDraft}
                          onChange={(e) => setImportDraft(e.target.value)}
                        />
                        {importError && (
                          <Text role="caption" tone="danger">
                            {importError}
                          </Text>
                        )}
                        <div className="pg-controls-row">
                          <Button size="sm" variant="solid" onClick={handleImport}>
                            Apply Imported Theme
                          </Button>
                        </div>
                      </Stack>
                    </div>
                  </CardContent>
                </Card>
              )}

              <section className="pg-hero-backdrop" aria-label="Active visual direction preview">
                <Card surface={surfaceVariant}>
                  <CardHeader>
                    <Stack direction="horizontal" gap="sm" style={{ flexWrap: 'wrap' }}>
                      <Badge tone="accent">{activeTheme.direction}</Badge>
                      <Badge tone={passingCount === contrastAudits.length ? 'success' : 'warning'}>
                        {passingCount}/{contrastAudits.length} WCAG AA
                      </Badge>
                    </Stack>
                    <Heading level={1} display size="xl" style={{ marginTop: '0.75rem' }}>
                      {activeTheme.label}
                    </Heading>
                    <Text role="body" tone="secondary" style={{ marginTop: '0.35rem' }}>
                      {activeTheme.description ||
                        'Custom OKLCH theme computed dynamically from semantic luminance ramps.'}
                    </Text>
                  </CardHeader>
                  <CardContent>
                    <Stack gap="md">
                      <div className="pg-controls-row">
                        <Button
                          variant="solid"
                          loading={buttonLoading}
                          onClick={() => {
                            setButtonLoading(true);
                            window.setTimeout(() => setButtonLoading(false), 900);
                          }}
                        >
                          Primary Action
                        </Button>
                        <Button variant="secondary">Secondary</Button>
                        <Button variant="outline">Outline</Button>
                        <Button variant="ghost">Ghost</Button>
                        <Button variant="danger">Danger</Button>
                      </div>

                      <div className="pg-controls-row">
                        <input
                          type="text"
                          aria-label="Focus ring test input"
                          defaultValue="Tab here to inspect focus ring"
                          className="pg-input"
                          style={{ minWidth: '16rem' }}
                        />
                        <Badge tone="success">Success</Badge>
                        <Badge tone="warning">Warning</Badge>
                        <Badge tone="info">Info</Badge>
                        <Badge tone="danger">Danger</Badge>
                      </div>
                    </Stack>
                  </CardContent>
                  <CardFooter>
                    <Text role="caption">
                      Display: <Code>{activeTheme.config.fontDisplay.split(',')[0]}</Code> · Radius:{' '}
                      <Code>{activeTheme.config.radiusControl}</Code> · Border:{' '}
                      <Code>{activeTheme.config.borderWidth}</Code>
                    </Text>
                  </CardFooter>
                </Card>
              </section>

              <Card surface={surfaceVariant}>
                <CardHeader>
                  <CardTitle>Typographic Scale &amp; Hierarchy</CardTitle>
                  <CardDescription>
                    Fluid clamp() display scales, semantic headings, dark-mode tracking
                    compensation, inline code, and tabular-nums metrics.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="pg-type-row">
                    <Heading level={1} display size="lg">
                      Tessera Display Scale
                    </Heading>
                    <Code>--ts-text-display-lg</Code>
                  </div>
                  <div className="pg-type-row">
                    <Heading level={2}>Architectural Section Heading</Heading>
                    <Code>--ts-text-heading-2</Code>
                  </div>
                  <div className="pg-type-row">
                    <Text role="body">
                      Body copy set at readable 1.55 leading for documentation and application UI.
                    </Text>
                    <Code>--ts-text-body-md</Code>
                  </div>
                  <div className="pg-type-row">
                    <Text role="label">Control Label · Optical Weight 500</Text>
                    <Code>--ts-text-label-md</Code>
                  </div>
                  <div className="pg-type-row">
                    <Text role="caption">
                      Caption metadata aligned on quiet muted ink without pill clutter.
                    </Text>
                    <Code>--ts-text-caption</Code>
                  </div>
                  <div className="pg-type-row">
                    <Numeric size="lg">98,412.75 ms · 14.28:1</Numeric>
                    <Code>--ts-text-numeric (tnum)</Code>
                  </div>
                </CardContent>
              </Card>

              <div className="pg-grid-2">
                <Card surface={surfaceVariant}>
                  <CardHeader>
                    <CardTitle>Nested ThemeScope Overrides</CardTitle>
                    <CardDescription>
                      Isolated local theme and dark/light inversions coexist safely inside any root
                      theme.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="pg-grid-2">
                      <ThemeScope
                        theme="luxury"
                        colorScheme="dark"
                        tokens={{ '--ts-radius-surface': '0.5rem' }}
                      >
                        <Card>
                          <CardHeader>
                            <Badge tone="accent">Luxury Dark Scope</Badge>
                            <CardTitle style={{ marginTop: '0.5rem' }}>Isolated Dark</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <Button size="sm" variant="solid">
                              Scoped Action
                            </Button>
                          </CardContent>
                        </Card>
                      </ThemeScope>

                      <ThemeScope
                        theme="expressive"
                        colorScheme="light"
                        tokens={{
                          '--ts-accent-solid': 'oklch(0.49 0.22 150)',
                          '--ts-accent-hover': 'oklch(0.43 0.22 150)',
                          '--ts-radius-surface': '0.75rem',
                        }}
                      >
                        <Card>
                          <CardHeader>
                            <Badge tone="accent">Token Override</Badge>
                            <CardTitle style={{ marginTop: '0.5rem' }}>Custom Emerald</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <Button size="sm" variant="solid">
                              Override Token
                            </Button>
                          </CardContent>
                        </Card>
                      </ThemeScope>
                    </div>
                  </CardContent>
                </Card>

                <Card surface={surfaceVariant}>
                  <CardHeader>
                    <CardTitle>Live WCAG 2.2 AA Contrast Audit</CardTitle>
                    <CardDescription>
                      Evaluated in real time from active OKLCH foreground/background semantic pairs.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {contrastAudits.map((audit) => (
                      <div key={audit.pair} className="pg-audit-row">
                        <Text role="body" size="sm">
                          {audit.pair}
                        </Text>
                        <Stack direction="horizontal" gap="sm">
                          <Numeric size="sm">{audit.ratio.toFixed(2)}:1</Numeric>
                          <Badge tone={audit.passes ? 'success' : 'danger'}>
                            {audit.passes ? 'PASS' : `< ${audit.minimum}:1`}
                          </Badge>
                        </Stack>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <Card surface={surfaceVariant}>
                <CardHeader>
                  <CardTitle>Resolved OKLCH Token Palette</CardTitle>
                  <CardDescription>
                    Surface elevation layers and semantic intent swatches driven exclusively by{' '}
                    <Code>--ts-*</Code> custom properties.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="pg-swatch-grid">
                    {(
                      [
                        ['bg-canvas', 'Canvas'],
                        ['bg-surface', 'Surface'],
                        ['bg-elevated', 'Elevated'],
                        ['bg-muted', 'Muted'],
                        ['accent-solid', 'Accent Solid'],
                        ['accent-soft', 'Accent Soft'],
                        ['success-solid', 'Success'],
                        ['warning-solid', 'Warning'],
                        ['danger-solid', 'Danger'],
                        ['info-solid', 'Info'],
                      ] as const
                    ).map(([tokenKey, label]) => (
                      <div key={tokenKey} className="pg-swatch-tile">
                        <div
                          className="pg-swatch-chip"
                          style={{ backgroundColor: `var(--ts-${tokenKey})` }}
                        />
                        <Text role="label" size="sm">
                          {label}
                        </Text>
                        <Text role="caption">{resolvedTokens[tokenKey]}</Text>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </main>
          </div>
        </div>
      </TesseraMotionProvider>
    </TesseraProvider>
  );
}
