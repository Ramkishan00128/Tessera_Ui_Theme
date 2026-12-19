import { useMemo, useState } from 'react';
import {
  Alert,
  AlertActions,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Numeric,
  Stack,
  Text,
} from '@tessera-ui/components';
import {
  generateCohesiveTheme,
  resolveSemanticTokens,
  type GenerateThemeOptions,
  type ThemeDefinition,
} from '@tessera-ui/themes';
import {
  formatColor,
  formatHex,
  formatOklch,
  generateColorHarmonies,
  generateTonalScale,
  parseAnyColor,
  validateContrastPairs,
  type ColorFormat,
  type SemanticTokenKey,
} from '@tessera-ui/tokens';

export interface ColorStudioPanelProps {
  theme: ThemeDefinition;
  effectiveScheme: 'light' | 'dark';
  onUpdateTheme: (updater: (prev: ThemeDefinition) => ThemeDefinition) => void;
  onApplyGeneratedTheme: (generated: ThemeDefinition) => void;
  onAnnounce: (msg: string) => void;
}

const EDITABLE_COLOR_TOKENS: ReadonlyArray<{
  key: SemanticTokenKey;
  label: string;
  group: 'Brand' | 'Surfaces & Ink' | 'Status' | 'Charts';
}> = [
  { key: 'accent-solid', label: 'Primary Accent', group: 'Brand' },
  { key: 'secondary-solid', label: 'Secondary', group: 'Brand' },
  { key: 'bg-canvas', label: 'Canvas Background', group: 'Surfaces & Ink' },
  { key: 'bg-surface', label: 'Surface Card', group: 'Surfaces & Ink' },
  { key: 'bg-muted', label: 'Muted Surface', group: 'Surfaces & Ink' },
  { key: 'ink-primary', label: 'Primary Text', group: 'Surfaces & Ink' },
  { key: 'ink-secondary', label: 'Secondary Text', group: 'Surfaces & Ink' },
  { key: 'border-default', label: 'Default Border', group: 'Surfaces & Ink' },
  { key: 'focus-ring', label: 'Focus Ring', group: 'Brand' },
  { key: 'success-solid', label: 'Success', group: 'Status' },
  { key: 'warning-solid', label: 'Warning', group: 'Status' },
  { key: 'danger-solid', label: 'Danger / Error', group: 'Status' },
  { key: 'info-solid', label: 'Information', group: 'Status' },
  { key: 'chart-1', label: 'Chart Series 1', group: 'Charts' },
  { key: 'chart-2', label: 'Chart Series 2', group: 'Charts' },
  { key: 'chart-3', label: 'Chart Series 3', group: 'Charts' },
  { key: 'chart-4', label: 'Chart Series 4', group: 'Charts' },
  { key: 'chart-5', label: 'Chart Series 5', group: 'Charts' },
];

export function ColorStudioPanel({
  theme,
  effectiveScheme,
  onUpdateTheme,
  onApplyGeneratedTheme,
  onAnnounce,
}: ColorStudioPanelProps) {
  const [selectedToken, setSelectedToken] = useState<SemanticTokenKey>('accent-solid');
  const [format, setFormat] = useState<ColorFormat>('oklch');
  const [manualInput, setManualInput] = useState<string>('');
  const [manualEditing, setManualEditing] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);

  // Smart Theme Generator state
  const [genPrimary, setGenPrimary] = useState('#2563eb');
  const [genSecondary, setGenSecondary] = useState('');
  const [genDirection, setGenDirection] =
    useState<NonNullable<GenerateThemeOptions['direction']>>('modern');
  const [genMode, setGenMode] = useState<'light' | 'dark'>(effectiveScheme);
  const [genContrast, setGenContrast] = useState<'AA' | 'AAA'>('AA');
  const [genError, setGenError] = useState<string | null>(null);

  const resolvedTokens = useMemo(
    () => resolveSemanticTokens(theme, effectiveScheme),
    [theme, effectiveScheme],
  );

  const activeValue = resolvedTokens[selectedToken];
  const parsedActive = useMemo(
    () => parseAnyColor(activeValue) ?? { l: 0.49, c: 0.21, h: 258, alpha: 1 },
    [activeValue],
  );

  const displayedInput = manualEditing ? manualInput : formatColor(parsedActive, format);
  const activeHex = formatHex(parsedActive);
  const tonalScale = useMemo(() => generateTonalScale(parsedActive), [parsedActive]);
  const harmonies = useMemo(() => generateColorHarmonies(parsedActive), [parsedActive]);
  const contrastAudits = useMemo(() => validateContrastPairs(resolvedTokens), [resolvedTokens]);
  const failingAudits = contrastAudits.filter((a) => !a.passes);

  const commitTokenValue = (key: SemanticTokenKey, formattedOklch: string) => {
    onUpdateTheme((prev) => {
      if (key.startsWith('chart-')) {
        const index = Number(key.replace('chart-', '')) - 1;
        const nextPalette: [string, string, string, string, string] = [
          ...(prev.chartPalette ?? [
            resolvedTokens['chart-1'],
            resolvedTokens['chart-2'],
            resolvedTokens['chart-3'],
            resolvedTokens['chart-4'],
            resolvedTokens['chart-5'],
          ]),
        ] as [string, string, string, string, string];
        if (index >= 0 && index < 5) {
          nextPalette[index] = formattedOklch;
        }
        return { ...prev, chartPalette: nextPalette };
      }

      const overrideKey = effectiveScheme === 'dark' ? 'darkOverrides' : 'lightOverrides';
      const nextOverrides = {
        ...prev[overrideKey],
        [key]: formattedOklch,
      };

      // Keep hover and focus tokens coherent when editing accent-solid or secondary-solid
      const parsed = parseAnyColor(formattedOklch);
      if (key === 'accent-solid' && parsed) {
        nextOverrides['accent-hover'] = formatOklch({
          ...parsed,
          l:
            effectiveScheme === 'dark'
              ? Math.min(0.86, parsed.l + 0.06)
              : Math.max(0.2, parsed.l - 0.06),
        });
        nextOverrides['focus-ring'] = formattedOklch;
      } else if (key === 'secondary-solid' && parsed) {
        nextOverrides['secondary-hover'] = formatOklch({
          ...parsed,
          l:
            effectiveScheme === 'dark'
              ? Math.min(0.86, parsed.l + 0.06)
              : Math.max(0.2, parsed.l - 0.06),
        });
      }

      return {
        ...prev,
        [overrideKey]: nextOverrides,
      };
    });
  };

  const handleManualCommit = (nextText: string) => {
    setManualInput(nextText);
    const parsed = parseAnyColor(nextText);
    if (!parsed) {
      setInputError(`Invalid ${format.toUpperCase()} color value.`);
      return;
    }
    setInputError(null);
    commitTokenValue(selectedToken, formatOklch(parsed));
  };

  const handleFixPair = (fgKey: SemanticTokenKey, suggestedFg: string) => {
    commitTokenValue(fgKey, suggestedFg);
    onAnnounce(`Updated ${fgKey} to meet WCAG AA contrast.`);
  };

  const handleFixAllContrast = () => {
    if (failingAudits.length === 0) return;
    onUpdateTheme((prev) => {
      const overrideKey = effectiveScheme === 'dark' ? 'darkOverrides' : 'lightOverrides';
      const next = { ...prev[overrideKey] };
      for (const audit of failingAudits) {
        if (audit.suggestedFg) {
          next[audit.fgKey] = audit.suggestedFg;
        }
      }
      return { ...prev, [overrideKey]: next };
    });
    onAnnounce(`Repaired ${failingAudits.length} contrast pairs to WCAG AA.`);
  };

  const handleGenerateCohesive = () => {
    try {
      const out = generateCohesiveTheme({
        id: `generated-${Date.now().toString(36)}`,
        label: `${genDirection[0]!.toUpperCase()}${genDirection.slice(1)} Palette`,
        primaryColor: genPrimary,
        secondaryColor: genSecondary.trim() || undefined,
        direction: genDirection,
        mode: genMode,
        targetContrast: genContrast,
      });
      setGenError(null);
      onApplyGeneratedTheme(out.theme);
      onAnnounce(`Generated contrast-validated ${genContrast} theme.`);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Could not parse input colors.');
    }
  };

  return (
    <Stack gap="lg">
      {failingAudits.length > 0 && (
        <Alert tone="warning">
          <AlertTitle>
            {failingAudits.length} semantic pair{failingAudits.length === 1 ? '' : 's'} below WCAG
            2.2 AA
          </AlertTitle>
          <AlertDescription>
            Text or interactive contrast fell below 4.5:1. Apply an accessible alternative below.
          </AlertDescription>
          <AlertActions>
            <Button size="sm" variant="solid" onClick={handleFixAllContrast}>
              Fix All Contrast
            </Button>
          </AlertActions>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Semantic Color Token Editor</CardTitle>
              <CardDescription>
                Editing {effectiveScheme} scheme tokens in HEX, RGB, HSL, or OKLCH with real-time
                gamut &amp; contrast feedback.
              </CardDescription>
            </div>
            <div className="flex items-center gap-1 rounded-[var(--ts-radius-control)] bg-muted p-1">
              {(['oklch', 'hex', 'rgb', 'hsl'] as ColorFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => {
                    setFormat(fmt);
                    setManualEditing(false);
                    setInputError(null);
                  }}
                  aria-pressed={format === fmt}
                  className={`whitespace-nowrap shrink-0 rounded-[calc(var(--ts-radius-control)-2px)] px-2.5 py-1 text-xs font-medium transition-colors ${
                    format === fmt
                      ? 'bg-surface text-ink-primary shadow-xs'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {fmt.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
            <div
              className="flex flex-col gap-1.5"
              role="listbox"
              aria-label="Semantic color tokens"
            >
              {EDITABLE_COLOR_TOKENS.map((item) => {
                const selected = selectedToken === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      setSelectedToken(item.key);
                      setManualEditing(false);
                      setInputError(null);
                    }}
                    className={`flex items-center justify-between gap-2 rounded-[var(--ts-radius-control)] border px-2.5 py-1.5 text-left text-xs transition-colors ${
                      selected
                        ? 'border-accent bg-accent-soft text-accent-ink font-semibold'
                        : 'border-border-subtle bg-canvas text-ink-primary hover:border-border-default'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-sm border border-border-default"
                        style={{ backgroundColor: resolvedTokens[item.key] }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="text-[11px] text-ink-muted">{item.group}</span>
                  </button>
                );
              })}
            </div>

            <Stack gap="md">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-[auto_minmax(0,1fr)]">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="studio-color-picker"
                    className="ts-text ts-text--label ts-text--label-sm"
                  >
                    Picker
                  </label>
                  <input
                    id="studio-color-picker"
                    type="color"
                    aria-label={`Pick color for ${selectedToken}`}
                    value={activeHex}
                    onChange={(e) => {
                      setManualEditing(false);
                      setInputError(null);
                      const parsed = parseAnyColor(e.target.value);
                      if (parsed) {
                        commitTokenValue(selectedToken, formatOklch(parsed));
                      }
                    }}
                    className="h-10 w-16 cursor-pointer rounded-[var(--ts-radius-control)] border border-border-default bg-surface p-1"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="studio-color-input"
                    className="ts-text ts-text--label ts-text--label-sm"
                  >
                    {selectedToken} ({format.toUpperCase()})
                  </label>
                  <input
                    id="studio-color-input"
                    type="text"
                    value={displayedInput}
                    onFocus={() => {
                      setManualEditing(true);
                      setManualInput(displayedInput);
                    }}
                    onBlur={() => setManualEditing(false)}
                    onChange={(e) => handleManualCommit(e.target.value)}
                    className="h-[var(--ts-control-height-md)] w-full rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-3 font-mono text-xs text-ink-primary"
                  />
                  {inputError && (
                    <Text role="caption" tone="danger">
                      {inputError}
                    </Text>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="color-oklch-l">Lightness</label>
                    <Numeric size="sm">{parsedActive.l.toFixed(2)}</Numeric>
                  </div>
                  <input
                    id="color-oklch-l"
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={parsedActive.l}
                    onChange={(e) => {
                      setManualEditing(false);
                      commitTokenValue(
                        selectedToken,
                        formatOklch({ ...parsedActive, l: Number(e.target.value) }),
                      );
                    }}
                    className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="color-oklch-c">Chroma</label>
                    <Numeric size="sm">{parsedActive.c.toFixed(3)}</Numeric>
                  </div>
                  <input
                    id="color-oklch-c"
                    type="range"
                    min={0}
                    max={0.32}
                    step={0.005}
                    value={parsedActive.c}
                    onChange={(e) => {
                      setManualEditing(false);
                      commitTokenValue(
                        selectedToken,
                        formatOklch({ ...parsedActive, c: Number(e.target.value) }),
                      );
                    }}
                    className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="color-oklch-h">Hue</label>
                    <Numeric size="sm">{Math.round(parsedActive.h)}°</Numeric>
                  </div>
                  <input
                    id="color-oklch-h"
                    type="range"
                    min={0}
                    max={360}
                    step={1}
                    value={parsedActive.h}
                    onChange={(e) => {
                      setManualEditing(false);
                      commitTokenValue(
                        selectedToken,
                        formatOklch({ ...parsedActive, h: Number(e.target.value) }),
                      );
                    }}
                    className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
                  />
                </div>
              </div>

              <div className="border-t border-border-subtle pt-4">
                <Text role="label" size="sm">
                  Tints &amp; Shades Scale (50–950)
                </Text>
                <div className="mt-2 grid grid-cols-11 gap-1.5">
                  {Object.entries(tonalScale).map(([stop, oklchVal]) => (
                    <button
                      key={stop}
                      type="button"
                      title={`Apply shade ${stop} (${oklchVal})`}
                      aria-label={`Apply shade ${stop}`}
                      onClick={() => commitTokenValue(selectedToken, oklchVal)}
                      className="flex flex-col items-center gap-1 rounded-[var(--ts-radius-xs)] p-1 text-[10px] hover:bg-muted"
                    >
                      <span
                        className="h-6 w-full rounded-[var(--ts-radius-xs)] border border-border-subtle"
                        style={{ backgroundColor: oklchVal }}
                      />
                      <span className="ts-numeric text-ink-muted">{stop}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-border-subtle pt-4">
                <Text role="label" size="sm">
                  Harmonies (Click to Apply to Secondary)
                </Text>
                <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="flex items-center justify-between rounded-[var(--ts-radius-control)] border border-border-subtle px-3 py-2">
                    <span className="text-xs text-ink-secondary">Complementary</span>
                    <button
                      type="button"
                      aria-label="Apply complementary color to secondary"
                      onClick={() => {
                        commitTokenValue('secondary-solid', harmonies.complementary);
                        onAnnounce('Applied complementary color to secondary token.');
                      }}
                      className="h-6 w-10 rounded-[var(--ts-radius-xs)] border border-border-default"
                      style={{ backgroundColor: harmonies.complementary }}
                    />
                  </div>

                  <div className="flex items-center justify-between rounded-[var(--ts-radius-control)] border border-border-subtle px-3 py-2">
                    <span className="text-xs text-ink-secondary">Analogous</span>
                    <div className="flex items-center gap-1.5">
                      {harmonies.analogous.map((clr, idx) => (
                        <button
                          key={clr + idx}
                          type="button"
                          aria-label={`Apply analogous color ${idx + 1} to secondary`}
                          onClick={() => {
                            commitTokenValue('secondary-solid', clr);
                            onAnnounce('Applied analogous color to secondary token.');
                          }}
                          className="h-6 w-6 rounded-[var(--ts-radius-xs)] border border-border-default"
                          style={{ backgroundColor: clr }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-[var(--ts-radius-control)] border border-border-subtle px-3 py-2">
                    <span className="text-xs text-ink-secondary">Triadic</span>
                    <div className="flex items-center gap-1.5">
                      {harmonies.triadic.map((clr, idx) => (
                        <button
                          key={clr + idx}
                          type="button"
                          aria-label={`Apply triadic color ${idx + 1} to secondary`}
                          onClick={() => {
                            commitTokenValue('secondary-solid', clr);
                            onAnnounce('Applied triadic color to secondary token.');
                          }}
                          className="h-6 w-6 rounded-[var(--ts-radius-xs)] border border-border-default"
                          style={{ backgroundColor: clr }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Stack>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>WCAG 2.2 AA Contrast Validator ({effectiveScheme})</CardTitle>
            <CardDescription>
              Real-time contrast audit across text, brand, and semantic pairs.
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border-subtle">
            {contrastAudits.map((audit) => (
              <div
                key={audit.pair}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="inline-flex h-5 w-8 items-center justify-center rounded-sm border border-border-subtle text-[10px] font-semibold"
                    style={{
                      backgroundColor: resolvedTokens[audit.bgKey],
                      color: resolvedTokens[audit.fgKey],
                    }}
                  >
                    Aa
                  </span>
                  <Text role="body" size="sm">
                    {audit.pair}
                  </Text>
                </div>
                <div className="flex items-center gap-2">
                  <Numeric size="sm">{audit.ratio.toFixed(2)}:1</Numeric>
                  <Badge tone={audit.passes ? 'success' : 'danger'}>
                    {audit.passes ? 'PASS' : `FAIL < ${audit.minimum}:1`}
                  </Badge>
                  {!audit.passes && audit.suggestedFg && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleFixPair(audit.fgKey, audit.suggestedFg!)}
                    >
                      Fix
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Smart Cohesive Theme Generator</CardTitle>
            <CardDescription>
              Generate full surface hierarchy, semantic ramps, chart palette, and WCAG-verified
              contrast from seed colors.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Stack gap="md">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1">
                  <label htmlFor="gen-primary" className="ts-text ts-text--label ts-text--label-sm">
                    Primary Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      aria-label="Generator primary color picker"
                      value={
                        parseAnyColor(genPrimary)
                          ? formatHex(parseAnyColor(genPrimary)!)
                          : '#2563eb'
                      }
                      onChange={(e) => setGenPrimary(e.target.value)}
                      className="h-9 w-11 shrink-0 cursor-pointer rounded-[var(--ts-radius-control)] border border-border-default bg-surface p-0.5"
                    />
                    <input
                      id="gen-primary"
                      type="text"
                      value={genPrimary}
                      onChange={(e) => setGenPrimary(e.target.value)}
                      className="h-[var(--ts-control-height-sm)] w-full rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2.5 font-mono text-xs text-ink-primary"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="gen-secondary"
                    className="ts-text ts-text--label ts-text--label-sm"
                  >
                    Secondary Color (Optional)
                  </label>
                  <input
                    id="gen-secondary"
                    type="text"
                    placeholder="Auto split-complementary"
                    value={genSecondary}
                    onChange={(e) => setGenSecondary(e.target.value)}
                    className="h-[var(--ts-control-height-sm)] w-full rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2.5 font-mono text-xs text-ink-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="gen-direction"
                    className="ts-text ts-text--label ts-text--label-sm"
                  >
                    Direction
                  </label>
                  <select
                    id="gen-direction"
                    value={genDirection}
                    onChange={(e) =>
                      setGenDirection(
                        e.target.value as NonNullable<GenerateThemeOptions['direction']>,
                      )
                    }
                    className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2 text-xs text-ink-primary"
                  >
                    <option value="modern">Modern</option>
                    <option value="minimal">Minimal</option>
                    <option value="editorial">Editorial</option>
                    <option value="glass">Glass</option>
                    <option value="luxury">Luxury</option>
                    <option value="neon">Neon</option>
                    <option value="high-contrast">High Contrast</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="gen-mode" className="ts-text ts-text--label ts-text--label-sm">
                    Default Mode
                  </label>
                  <select
                    id="gen-mode"
                    value={genMode}
                    onChange={(e) => setGenMode(e.target.value as 'light' | 'dark')}
                    className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2 text-xs text-ink-primary"
                  >
                    <option value="light">Light Mode</option>
                    <option value="dark">Dark Mode</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="gen-contrast"
                    className="ts-text ts-text--label ts-text--label-sm"
                  >
                    WCAG Target
                  </label>
                  <select
                    id="gen-contrast"
                    value={genContrast}
                    onChange={(e) => setGenContrast(e.target.value as 'AA' | 'AAA')}
                    className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2 text-xs text-ink-primary"
                  >
                    <option value="AA">WCAG AA (4.5:1)</option>
                    <option value="AAA">WCAG AAA (7.0:1)</option>
                  </select>
                </div>
              </div>

              {genError && (
                <Text role="caption" tone="danger">
                  {genError}
                </Text>
              )}

              <div>
                <Button variant="solid" size="sm" onClick={handleGenerateCohesive}>
                  Generate Cohesive Theme
                </Button>
              </div>
            </Stack>
          </CardContent>
        </Card>
      </div>
    </Stack>
  );
}
