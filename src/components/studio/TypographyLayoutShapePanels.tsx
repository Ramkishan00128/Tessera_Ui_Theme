import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Code,
  Heading,
  Numeric,
  Stack,
  Text,
} from '@tessera-ui/components';
import type { Density } from '@tessera-ui/core';
import { isSafeExternalFontUrl, type ThemeDefinition } from '@tessera-ui/themes';

interface StudioPanelProps {
  theme: ThemeDefinition;
  onUpdateTheme: (updater: (prev: ThemeDefinition) => ThemeDefinition) => void;
  onAnnounce: (msg: string) => void;
}

const DISPLAY_FONTS = [
  {
    label: 'Plus Jakarta Sans',
    value: "'Plus Jakarta Sans', 'Outfit', ui-sans-serif, system-ui, sans-serif",
  },
  { label: 'Outfit', value: "'Outfit', 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif" },
  {
    label: 'Bricolage Grotesque',
    value: "'Bricolage Grotesque', 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
  },
  { label: 'Fraunces (Serif)', value: "'Fraunces', 'Georgia', ui-serif, serif" },
  { label: 'Playfair Display (Serif)', value: "'Playfair Display', 'Georgia', ui-serif, serif" },
  { label: 'Manrope', value: "'Manrope', ui-sans-serif, system-ui, sans-serif" },
];

const BODY_FONTS = [
  {
    label: 'DM Sans',
    value: "'DM Sans', 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
  },
  {
    label: 'Plus Jakarta Sans',
    value: "'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
  },
  { label: 'Public Sans', value: "'Public Sans', ui-sans-serif, system-ui, sans-serif" },
  { label: 'Manrope', value: "'Manrope', ui-sans-serif, system-ui, sans-serif" },
  { label: 'Source Serif 4', value: "'Source Serif 4', ui-serif, serif" },
];

const MONO_FONTS = [
  { label: 'JetBrains Mono', value: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace" },
  { label: 'IBM Plex Mono', value: "'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace" },
  { label: 'Space Mono', value: "'Space Mono', ui-monospace, SFMono-Regular, monospace" },
];

export function TypographyStudioPanel({ theme, onUpdateTheme, onAnnounce }: StudioPanelProps) {
  const typo = theme.typography ?? {};
  const [fontUrlDraft, setFontUrlDraft] = useState(typo.externalFontUrl ?? '');
  const [fontUrlError, setFontUrlError] = useState<string | null>(null);

  const updateTypo = (patch: Partial<NonNullable<ThemeDefinition['typography']>>) => {
    onUpdateTheme((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        ...(patch.fontDisplay ? { fontDisplay: patch.fontDisplay } : {}),
        ...(patch.fontSans ? { fontSans: patch.fontSans } : {}),
      },
      typography: {
        ...(prev.typography ?? {}),
        ...patch,
      },
    }));
  };

  const applyExternalFontUrl = () => {
    const trimmed = fontUrlDraft.trim();
    if (!isSafeExternalFontUrl(trimmed)) {
      setFontUrlError(
        'Only HTTPS font URLs from fonts.googleapis.com, fonts.bunny.net, or use.typekit.net are allowed.',
      );
      return;
    }
    setFontUrlError(null);
    updateTypo({ externalFontUrl: trimmed || undefined });
    if (trimmed && typeof document !== 'undefined') {
      const id = 'tessera-studio-external-font';
      let link = document.getElementById(id) as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.id = id;
        link.rel = 'stylesheet';
        document.head.appendChild(link);
      }
      link.href = trimmed;
      onAnnounce('Loaded external font stylesheet.');
    }
  };

  return (
    <Stack gap="lg">
      <Card>
        <CardHeader>
          <CardTitle>Font Families &amp; Weights</CardTitle>
          <CardDescription>
            Pair display, body, and tabular monospace faces with weight and tracking controls.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Stack gap="md">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="typo-display-font"
                  className="ts-text ts-text--label ts-text--label-sm"
                >
                  Display Font
                </label>
                <select
                  id="typo-display-font"
                  value={typo.fontDisplay ?? theme.config.fontDisplay}
                  onChange={(e) => updateTypo({ fontDisplay: e.target.value })}
                  className="h-[var(--ts-control-height-md)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2.5 text-xs text-ink-primary"
                >
                  {DISPLAY_FONTS.map((f) => (
                    <option key={f.label} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="typo-body-font"
                  className="ts-text ts-text--label ts-text--label-sm"
                >
                  Body Font
                </label>
                <select
                  id="typo-body-font"
                  value={typo.fontSans ?? theme.config.fontSans}
                  onChange={(e) => updateTypo({ fontSans: e.target.value })}
                  className="h-[var(--ts-control-height-md)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2.5 text-xs text-ink-primary"
                >
                  {BODY_FONTS.map((f) => (
                    <option key={f.label} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="typo-mono-font"
                  className="ts-text ts-text--label ts-text--label-sm"
                >
                  Monospace Font
                </label>
                <select
                  id="typo-mono-font"
                  value={typo.fontMono ?? MONO_FONTS[0]!.value}
                  onChange={(e) => updateTypo({ fontMono: e.target.value })}
                  className="h-[var(--ts-control-height-md)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2.5 text-xs text-ink-primary"
                >
                  {MONO_FONTS.map((f) => (
                    <option key={f.label} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="typo-heading-scale">Heading Scale</label>
                  <Numeric size="sm">{(typo.headingScale ?? 1).toFixed(2)}×</Numeric>
                </div>
                <input
                  id="typo-heading-scale"
                  type="range"
                  min={0.8}
                  max={1.45}
                  step={0.05}
                  value={typo.headingScale ?? 1}
                  onChange={(e) => updateTypo({ headingScale: Number(e.target.value) })}
                  className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="typo-body-scale">Body Scale</label>
                  <Numeric size="sm">{(typo.bodyScale ?? 1).toFixed(2)}×</Numeric>
                </div>
                <input
                  id="typo-body-scale"
                  type="range"
                  min={0.85}
                  max={1.25}
                  step={0.05}
                  value={typo.bodyScale ?? 1}
                  onChange={(e) => updateTypo({ bodyScale: Number(e.target.value) })}
                  className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="typo-lh-scale">Line Height</label>
                  <Numeric size="sm">{(typo.lineHeightScale ?? 1).toFixed(2)}×</Numeric>
                </div>
                <input
                  id="typo-lh-scale"
                  type="range"
                  min={0.85}
                  max={1.35}
                  step={0.05}
                  value={typo.lineHeightScale ?? 1}
                  onChange={(e) => updateTypo({ lineHeightScale: Number(e.target.value) })}
                  className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="typo-tracking" className="ts-text ts-text--label ts-text--label-sm">
                  Letter Spacing
                </label>
                <select
                  id="typo-tracking"
                  value={typo.letterSpacingOffset ?? '0em'}
                  onChange={(e) => updateTypo({ letterSpacingOffset: e.target.value })}
                  className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2 text-xs text-ink-primary"
                >
                  <option value="-0.02em">Tight (-0.02em)</option>
                  <option value="0em">Normal (0em)</option>
                  <option value="0.008em">Optical Dark (+0.008em)</option>
                  <option value="0.02em">Wide (+0.02em)</option>
                </select>
              </div>
            </div>

            <div className="border-t border-border-subtle pt-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="typo-external-url"
                    className="ts-text ts-text--label ts-text--label-sm"
                  >
                    Validated External Stylesheet URL (Google Fonts / Bunny Fonts / Typekit)
                  </label>
                  <input
                    id="typo-external-url"
                    type="url"
                    placeholder="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700&display=swap"
                    value={fontUrlDraft}
                    onChange={(e) => setFontUrlDraft(e.target.value)}
                    className="h-[var(--ts-control-height-sm)] w-full rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-3 font-mono text-xs text-ink-primary"
                  />
                </div>
                <Button size="sm" variant="outline" onClick={applyExternalFontUrl}>
                  Load Font
                </Button>
              </div>
              {fontUrlError && (
                <Text role="caption" tone="danger" className="mt-1">
                  {fontUrlError}
                </Text>
              )}
            </div>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Live Typography Hierarchy &amp; Overflow Guard</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3 overflow-hidden" style={{ overflowWrap: 'anywhere' }}>
            <Heading level={1} display size="xl">
              Responsive Display Hierarchy
            </Heading>
            <Heading level={2} size="lg">
              Section Heading Scale &amp; Rhythm
            </Heading>
            <Text role="body">
              Body prose wraps cleanly within its container measure without horizontal clipping even
              when heading or body scales are increased.
            </Text>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <Numeric>12,480.50</Numeric>
              <Code>--ts-font-display</Code>
              <Badge tone="accent">Tabular Numerals</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </Stack>
  );
}

export function LayoutStudioPanel({ theme, onUpdateTheme }: StudioPanelProps) {
  const layout = theme.layoutShape ?? {};

  return (
    <Stack gap="lg">
      <Card>
        <CardHeader>
          <CardTitle>Density, Spacing &amp; Container Bounds</CardTitle>
          <CardDescription>
            Adjust interactive control heights, spacing scale multipliers, and max container widths.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Stack gap="md">
            <div>
              <Text role="label" size="sm">
                Component Density
              </Text>
              <div className="mt-2 flex flex-wrap gap-2">
                {(['compact', 'comfortable', 'spacious'] as Density[]).map((d) => (
                  <Button
                    key={d}
                    size="sm"
                    variant={theme.config.density === d ? 'solid' : 'outline'}
                    onClick={() =>
                      onUpdateTheme((prev) => ({
                        ...prev,
                        config: { ...prev.config, density: d },
                      }))
                    }
                  >
                    {d[0]!.toUpperCase()}
                    {d.slice(1)}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="layout-spacing-scale">Spacing Scale</label>
                  <Numeric size="sm">{(layout.spacingScale ?? 1).toFixed(2)}×</Numeric>
                </div>
                <input
                  id="layout-spacing-scale"
                  type="range"
                  min={0.75}
                  max={1.45}
                  step={0.05}
                  value={layout.spacingScale ?? 1}
                  onChange={(e) =>
                    onUpdateTheme((prev) => ({
                      ...prev,
                      layoutShape: {
                        ...(prev.layoutShape ?? {}),
                        spacingScale: Number(e.target.value),
                      },
                    }))
                  }
                  className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="layout-max-width"
                  className="ts-text ts-text--label ts-text--label-sm"
                >
                  Container Max Width
                </label>
                <select
                  id="layout-max-width"
                  value={layout.containerMaxWidth ?? '75rem'}
                  onChange={(e) =>
                    onUpdateTheme((prev) => ({
                      ...prev,
                      layoutShape: {
                        ...(prev.layoutShape ?? {}),
                        containerMaxWidth: e.target.value,
                      },
                    }))
                  }
                  className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2 text-xs text-ink-primary"
                >
                  <option value="60rem">Narrow (60rem / 960px)</option>
                  <option value="75rem">Standard (75rem / 1200px)</option>
                  <option value="86rem">Wide (86rem / 1376px)</option>
                  <option value="96rem">Full Studio (96rem)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="layout-section-gap"
                  className="ts-text ts-text--label ts-text--label-sm"
                >
                  Section Gap
                </label>
                <select
                  id="layout-section-gap"
                  value={layout.sectionGap ?? '3rem'}
                  onChange={(e) =>
                    onUpdateTheme((prev) => ({
                      ...prev,
                      layoutShape: {
                        ...(prev.layoutShape ?? {}),
                        sectionGap: e.target.value,
                      },
                    }))
                  }
                  className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2 text-xs text-ink-primary"
                >
                  <option value="1.5rem">Tight (1.5rem)</option>
                  <option value="2.25rem">Compact (2.25rem)</option>
                  <option value="3rem">Balanced (3rem)</option>
                  <option value="4.5rem">Editorial (4.5rem)</option>
                </select>
              </div>
            </div>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}

const CONTROL_RADII = [
  { label: '0px', value: 'var(--ts-radius-none)' },
  { label: 'xs (4px)', value: 'var(--ts-radius-xs)' },
  { label: 'sm (6px)', value: 'var(--ts-radius-sm)' },
  { label: 'md (8px)', value: 'var(--ts-radius-md)' },
  { label: 'lg (12px)', value: 'var(--ts-radius-lg)' },
  { label: 'xl (16px)', value: 'var(--ts-radius-xl)' },
  { label: 'full', value: 'var(--ts-radius-full)' },
];

export function ShapeStudioPanel({ theme, onUpdateTheme }: StudioPanelProps) {
  const layout = theme.layoutShape ?? {};

  return (
    <Card>
      <CardHeader>
        <CardTitle>Radius, Border &amp; Glass Surface Geometry</CardTitle>
        <CardDescription>
          Control global corner radii, structural border weight, focus outline width, and glass
          backdrop blur.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Stack gap="md">
          <div>
            <Text role="label" size="sm">
              Control Radius (Buttons, Inputs, Tabs)
            </Text>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {CONTROL_RADII.map((r) => (
                <Button
                  key={r.label}
                  size="sm"
                  variant={theme.config.radiusControl === r.value ? 'solid' : 'outline'}
                  onClick={() =>
                    onUpdateTheme((prev) => ({
                      ...prev,
                      config: { ...prev.config, radiusControl: r.value },
                    }))
                  }
                >
                  {r.label}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <Text role="label" size="sm">
              Surface Radius (Cards, Dialogs, Tables)
            </Text>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {CONTROL_RADII.slice(0, 6).map((r) => (
                <Button
                  key={r.label}
                  size="sm"
                  variant={theme.config.radiusSurface === r.value ? 'solid' : 'outline'}
                  onClick={() =>
                    onUpdateTheme((prev) => ({
                      ...prev,
                      config: { ...prev.config, radiusSurface: r.value },
                    }))
                  }
                >
                  {r.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <Text role="label" size="sm">
                Border Width
              </Text>
              <div className="mt-2 flex gap-1.5">
                {['1px', '1.5px', '2px'].map((bw) => (
                  <Button
                    key={bw}
                    size="sm"
                    variant={theme.config.borderWidth === bw ? 'solid' : 'outline'}
                    onClick={() =>
                      onUpdateTheme((prev) => ({
                        ...prev,
                        config: { ...prev.config, borderWidth: bw },
                      }))
                    }
                  >
                    {bw}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <Text role="label" size="sm">
                Focus Outline Width
              </Text>
              <div className="mt-2 flex gap-1.5">
                {['1px', '2px', '3px'].map((ow) => (
                  <Button
                    key={ow}
                    size="sm"
                    variant={(layout.outlineWidth ?? '2px') === ow ? 'solid' : 'outline'}
                    onClick={() =>
                      onUpdateTheme((prev) => ({
                        ...prev,
                        layoutShape: { ...(prev.layoutShape ?? {}), outlineWidth: ow },
                      }))
                    }
                  >
                    {ow}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <Text role="label" size="sm">
                Glass Backdrop Blur
              </Text>
              <div className="mt-2 flex gap-1.5">
                {['0px', '8px', '16px', '24px'].map((blur) => (
                  <Button
                    key={blur}
                    size="sm"
                    variant={theme.config.backdropBlur === blur ? 'solid' : 'outline'}
                    onClick={() =>
                      onUpdateTheme((prev) => ({
                        ...prev,
                        config: { ...prev.config, backdropBlur: blur },
                      }))
                    }
                  >
                    {blur}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </Stack>
      </CardContent>
    </Card>
  );
}

const ELEVATION_OPTIONS = [
  { label: 'Flat', value: 'var(--ts-shadow-none)' },
  { label: 'XS', value: 'var(--ts-shadow-xs)' },
  { label: 'SM', value: 'var(--ts-shadow-sm)' },
  { label: 'MD', value: 'var(--ts-shadow-md)' },
  { label: 'LG', value: 'var(--ts-shadow-lg)' },
  { label: 'XL', value: 'var(--ts-shadow-xl)' },
];

export function ShadowStudioPanel({ theme, onUpdateTheme }: StudioPanelProps) {
  const layout = theme.layoutShape ?? {};

  return (
    <Card>
      <CardHeader>
        <CardTitle>Elevation, Shadow Depth &amp; Overlay Scrim</CardTitle>
        <CardDescription>
          Tune card elevation levels, overlay shadows, and modal scrim opacity.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Stack gap="md">
          <div>
            <Text role="label" size="sm">
              Raised Surface Elevation
            </Text>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ELEVATION_OPTIONS.slice(0, 5).map((opt) => (
                <Button
                  key={opt.label}
                  size="sm"
                  variant={theme.config.elevationRaised === opt.value ? 'solid' : 'outline'}
                  onClick={() =>
                    onUpdateTheme((prev) => ({
                      ...prev,
                      config: { ...prev.config, elevationRaised: opt.value },
                    }))
                  }
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <Text role="label" size="sm">
              Floating / Overlay Elevation
            </Text>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ELEVATION_OPTIONS.slice(2).map((opt) => (
                <Button
                  key={opt.label}
                  size="sm"
                  variant={theme.config.elevationOverlay === opt.value ? 'solid' : 'outline'}
                  onClick={() =>
                    onUpdateTheme((prev) => ({
                      ...prev,
                      config: { ...prev.config, elevationOverlay: opt.value },
                    }))
                  }
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="shadow-overlay-opacity">Overlay Scrim Opacity</label>
                <Numeric size="sm">{Math.round((layout.overlayOpacity ?? 0.42) * 100)}%</Numeric>
              </div>
              <input
                id="shadow-overlay-opacity"
                type="range"
                min={0.15}
                max={0.85}
                step={0.05}
                value={layout.overlayOpacity ?? 0.42}
                onChange={(e) =>
                  onUpdateTheme((prev) => ({
                    ...prev,
                    layoutShape: {
                      ...(prev.layoutShape ?? {}),
                      overlayOpacity: Number(e.target.value),
                    },
                  }))
                }
                className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="shadow-intensity">Shadow Intensity Scale</label>
                <Numeric size="sm">{(layout.shadowIntensity ?? 1).toFixed(2)}×</Numeric>
              </div>
              <input
                id="shadow-intensity"
                type="range"
                min={0}
                max={2}
                step={0.1}
                value={layout.shadowIntensity ?? 1}
                onChange={(e) =>
                  onUpdateTheme((prev) => ({
                    ...prev,
                    layoutShape: {
                      ...(prev.layoutShape ?? {}),
                      shadowIntensity: Number(e.target.value),
                    },
                  }))
                }
                className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
              />
            </div>
          </div>
        </Stack>
      </CardContent>
    </Card>
  );
}
