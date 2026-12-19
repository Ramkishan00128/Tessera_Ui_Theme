import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  MetricCard,
  Numeric,
  Stack,
  Text,
} from '@tessera-ui/components';
import { ThemeScope, type ScopedComponentOverride } from '@tessera-ui/core';
import {
  type ComponentThemeOverride,
  type ComponentThemeTarget,
  type MotionIntensityLevel,
  type ThemeDefinition,
  type ThemeMotionConfig,
} from '@tessera-ui/themes';
import { COMPONENT_TARGET_META } from './studioTypes.ts';

interface MotionPanelProps {
  theme: ThemeDefinition;
  onUpdateTheme: (updater: (prev: ThemeDefinition) => ThemeDefinition) => void;
  onAnnounce: (msg: string) => void;
}

const INTENSITY_LEVELS: ReadonlyArray<{
  id: MotionIntensityLevel;
  label: string;
  summary: string;
}> = [
  { id: 'none', label: 'None (0ms)', summary: 'Instant transitions, zero spring overshoot' },
  { id: 'subtle', label: 'Subtle (0.75×)', summary: 'Short calm eases for enterprise density' },
  { id: 'normal', label: 'Normal (1.0×)', summary: 'Balanced Tessera default motion curves' },
  {
    id: 'expressive',
    label: 'Expressive (1.2×)',
    summary: 'Snappy spring physics and playful lifts',
  },
];

const PRESETS: NonNullable<ThemeMotionConfig['preset']>[] = [
  'instant',
  'subtle',
  'smooth',
  'expressive',
  'spring',
  'cinematic',
];

const EASINGS: NonNullable<ThemeMotionConfig['easing']>[] = [
  'linear',
  'easeOut',
  'easeInOut',
  'expoOut',
  'snappySpring',
  'gentleSpring',
  'cinematic',
];

export function MotionStudioPanel({ theme, onUpdateTheme, onAnnounce }: MotionPanelProps) {
  const motion = theme.motion ?? {};
  const [replayCount, setReplayCount] = useState(0);

  const updateMotion = (patch: Partial<ThemeMotionConfig>) => {
    onUpdateTheme((prev) => ({
      ...prev,
      motion: {
        ...(prev.motion ?? {}),
        ...patch,
      },
    }));
  };

  const intensity = motion.intensity ?? 'normal';
  const durationScale = motion.durationScale ?? 1;
  const durationBase = motion.durationBase ?? 200;
  const stiffness = motion.stiffness ?? 340;
  const damping = motion.damping ?? 26;

  return (
    <Stack gap="lg">
      <Card>
        <CardHeader>
          <CardTitle>Global Motion Engine Profile</CardTitle>
          <CardDescription>
            Synchronizes directly with TesseraMotionProvider, CSS duration scales, and spring
            physics.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Stack gap="md">
            <div>
              <Text role="label" size="sm">
                Motion Intensity
              </Text>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {INTENSITY_LEVELS.map((lvl) => {
                  const active = intensity === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        const scale =
                          lvl.id === 'none'
                            ? 0
                            : lvl.id === 'subtle'
                              ? 0.75
                              : lvl.id === 'expressive'
                                ? 1.2
                                : 1;
                        updateMotion({ intensity: lvl.id, durationScale: scale });
                        onAnnounce(`Motion intensity set to ${lvl.label}.`);
                      }}
                      className={`flex flex-col items-start gap-0.5 rounded-[var(--ts-radius-control)] border px-3 py-2 text-left transition-colors ${
                        active
                          ? 'border-accent bg-accent-soft text-accent-ink'
                          : 'border-border-subtle bg-canvas text-ink-primary hover:border-border-default'
                      }`}
                    >
                      <span className="text-xs font-semibold">{lvl.label}</span>
                      <span className="text-[11px] text-ink-secondary">{lvl.summary}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="motion-preset" className="ts-text ts-text--label ts-text--label-sm">
                  Signature Preset
                </label>
                <select
                  id="motion-preset"
                  value={motion.preset ?? 'smooth'}
                  onChange={(e) =>
                    updateMotion({
                      preset: e.target.value as NonNullable<ThemeMotionConfig['preset']>,
                    })
                  }
                  className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2.5 text-xs text-ink-primary"
                >
                  {PRESETS.map((p) => (
                    <option key={p} value={p}>
                      {p[0]!.toUpperCase()}
                      {p.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="motion-easing" className="ts-text ts-text--label ts-text--label-sm">
                  Easing Curve
                </label>
                <select
                  id="motion-easing"
                  value={motion.easing ?? 'gentleSpring'}
                  onChange={(e) =>
                    updateMotion({
                      easing: e.target.value as NonNullable<ThemeMotionConfig['easing']>,
                    })
                  }
                  className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2.5 text-xs text-ink-primary"
                >
                  {EASINGS.map((ease) => (
                    <option key={ease} value={ease}>
                      {ease}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="motion-entrance"
                  className="ts-text ts-text--label ts-text--label-sm"
                >
                  Entrance Style
                </label>
                <select
                  id="motion-entrance"
                  value={motion.entranceBehavior ?? 'fade'}
                  onChange={(e) =>
                    updateMotion({
                      entranceBehavior: e.target.value as NonNullable<
                        ThemeMotionConfig['entranceBehavior']
                      >,
                    })
                  }
                  className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2.5 text-xs text-ink-primary"
                >
                  <option value="fade">Fade</option>
                  <option value="slide">Slide</option>
                  <option value="scale">Scale</option>
                  <option value="none">None</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="motion-reduced"
                  className="ts-text ts-text--label ts-text--label-sm"
                >
                  Reduced Motion Policy
                </label>
                <select
                  id="motion-reduced"
                  value={motion.reducedMotion ?? 'user'}
                  onChange={(e) =>
                    updateMotion({
                      reducedMotion: e.target.value as NonNullable<
                        ThemeMotionConfig['reducedMotion']
                      >,
                    })
                  }
                  className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2.5 text-xs text-ink-primary"
                >
                  <option value="user">Respect OS Preference (user)</option>
                  <option value="always">Force Reduced (always)</option>
                  <option value="never">Allow Motion (never)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="motion-duration-scale">Duration Scale</label>
                  <Numeric size="sm">{durationScale.toFixed(2)}×</Numeric>
                </div>
                <input
                  id="motion-duration-scale"
                  type="range"
                  min={0}
                  max={2}
                  step={0.05}
                  value={durationScale}
                  onChange={(e) => updateMotion({ durationScale: Number(e.target.value) })}
                  className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="motion-duration-base">Base Duration</label>
                  <Numeric size="sm">{durationBase}ms</Numeric>
                </div>
                <input
                  id="motion-duration-base"
                  type="range"
                  min={60}
                  max={600}
                  step={20}
                  value={durationBase}
                  onChange={(e) => updateMotion({ durationBase: Number(e.target.value) })}
                  className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="motion-stiffness">Spring Stiffness</label>
                  <Numeric size="sm">{stiffness}</Numeric>
                </div>
                <input
                  id="motion-stiffness"
                  type="range"
                  min={120}
                  max={600}
                  step={10}
                  value={stiffness}
                  onChange={(e) => updateMotion({ stiffness: Number(e.target.value) })}
                  className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="motion-damping">Spring Damping</label>
                  <Numeric size="sm">{damping}</Numeric>
                </div>
                <input
                  id="motion-damping"
                  type="range"
                  min={10}
                  max={50}
                  step={1}
                  value={damping}
                  onChange={(e) => updateMotion({ damping: Number(e.target.value) })}
                  className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
                />
              </div>
            </div>
          </Stack>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Component Animation Presets</CardTitle>
            <CardDescription>
              Assign per-component motion signatures for interactive triggers and floating panels.
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border-subtle">
            {(
              [
                'button',
                'card',
                'dialog',
                'dropdown',
                'tooltip',
                'navigation',
              ] as ComponentThemeTarget[]
            ).map((target) => {
              const current = motion.componentPresets?.[target] ?? motion.preset ?? 'smooth';
              return (
                <div
                  key={target}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <span className="text-xs font-medium capitalize text-ink-primary">{target}</span>
                  <select
                    aria-label={`Animation preset for ${target}`}
                    value={current}
                    onChange={(e) =>
                      updateMotion({
                        componentPresets: {
                          ...(motion.componentPresets ?? {}),
                          [target]: e.target.value as NonNullable<ThemeMotionConfig['preset']>,
                        },
                      })
                    }
                    className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2 text-xs text-ink-primary"
                  >
                    {PRESETS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle>Live Motion Stage</CardTitle>
                <CardDescription>
                  Test entrance timing, hover elevation, and tactile press response.
                </CardDescription>
              </div>
              <Button size="sm" variant="outline" onClick={() => setReplayCount((c) => c + 1)}>
                Replay Entrance
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div
              key={replayCount}
              className="flex flex-col gap-4 rounded-[var(--ts-radius-surface)] border border-border-subtle bg-canvas p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Text role="label" size="sm">
                    {motion.preset ?? 'smooth'} · {Math.round(durationBase * durationScale)}ms
                  </Text>
                  <Text role="caption">
                    Stiffness {stiffness} / Damping {damping}
                  </Text>
                </div>
                <Badge tone="accent">{intensity}</Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="solid">Tactile Press</Button>
                <Button variant="outline">Hover Lift</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Stack>
  );
}

interface ComponentStylingPanelProps {
  theme: ThemeDefinition;
  onUpdateTheme: (updater: (prev: ThemeDefinition) => ThemeDefinition) => void;
  onAnnounce: (msg: string) => void;
}

export function ComponentStylingPanel({
  theme,
  onUpdateTheme,
  onAnnounce,
}: ComponentStylingPanelProps) {
  const [selectedTarget, setSelectedTarget] = useState<ComponentThemeTarget>('button');
  const currentOverride: ComponentThemeOverride = theme.componentOverrides?.[selectedTarget] ?? {};
  const targetMeta = COMPONENT_TARGET_META.find((t) => t.id === selectedTarget)!;

  const updateTargetOverride = (patch: Partial<ComponentThemeOverride>) => {
    onUpdateTheme((prev) => ({
      ...prev,
      componentOverrides: {
        ...(prev.componentOverrides ?? {}),
        [selectedTarget]: {
          ...(prev.componentOverrides?.[selectedTarget] ?? {}),
          ...patch,
        },
      },
    }));
  };

  const resetTarget = () => {
    onUpdateTheme((prev) => {
      const next = { ...(prev.componentOverrides ?? {}) };
      delete next[selectedTarget];
      return {
        ...prev,
        componentOverrides: Object.keys(next).length > 0 ? next : undefined,
      };
    });
    onAnnounce(`Reset ${targetMeta.label} component overrides.`);
  };

  const previewScopedOverrides: Record<string, ScopedComponentOverride> = {
    [selectedTarget]: currentOverride,
  };

  return (
    <Stack gap="lg">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Component-Level Theme Overrides</CardTitle>
              <CardDescription>
                Customize individual component families via --ts-comp-* CSS variables without
                mutating global semantic tokens.
              </CardDescription>
            </div>
            <Button size="sm" variant="outline" onClick={resetTarget}>
              Reset {targetMeta.label}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
            <div className="flex flex-col gap-1.5" role="listbox" aria-label="Component targets">
              {COMPONENT_TARGET_META.map((item) => {
                const active = selectedTarget === item.id;
                const hasCustom =
                  Boolean(theme.componentOverrides?.[item.id]) &&
                  Object.values(theme.componentOverrides?.[item.id] ?? {}).some(Boolean);
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => setSelectedTarget(item.id)}
                    className={`flex items-center justify-between gap-2 rounded-[var(--ts-radius-control)] border px-3 py-2 text-left text-xs transition-colors ${
                      active
                        ? 'border-accent bg-accent-soft text-accent-ink font-semibold'
                        : 'border-border-subtle bg-canvas text-ink-primary hover:border-border-default'
                    }`}
                  >
                    <span>{item.label}</span>
                    {hasCustom && <Badge tone="accent">Custom</Badge>}
                  </button>
                );
              })}
            </div>

            <Stack gap="md">
              <div>
                <Text role="label" size="sm">
                  {targetMeta.label}
                </Text>
                <Text role="caption">{targetMeta.description}</Text>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex flex-col gap-1">
                  <label htmlFor="comp-bg" className="ts-text ts-text--label ts-text--label-sm">
                    Background
                  </label>
                  <input
                    id="comp-bg"
                    type="text"
                    placeholder="Inherit global token"
                    value={currentOverride.background ?? ''}
                    onChange={(e) =>
                      updateTargetOverride({ background: e.target.value || undefined })
                    }
                    className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2.5 font-mono text-xs text-ink-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="comp-fg" className="ts-text ts-text--label ts-text--label-sm">
                    Foreground / Ink
                  </label>
                  <input
                    id="comp-fg"
                    type="text"
                    placeholder="Inherit global token"
                    value={currentOverride.foreground ?? ''}
                    onChange={(e) =>
                      updateTargetOverride({ foreground: e.target.value || undefined })
                    }
                    className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2.5 font-mono text-xs text-ink-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="comp-border" className="ts-text ts-text--label ts-text--label-sm">
                    Border Color
                  </label>
                  <input
                    id="comp-border"
                    type="text"
                    placeholder="Inherit border token"
                    value={currentOverride.border ?? ''}
                    onChange={(e) => updateTargetOverride({ border: e.target.value || undefined })}
                    className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2.5 font-mono text-xs text-ink-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="comp-radius" className="ts-text ts-text--label ts-text--label-sm">
                    Border Radius
                  </label>
                  <input
                    id="comp-radius"
                    type="text"
                    placeholder="e.g. 9999px or 12px"
                    value={currentOverride.radius ?? ''}
                    onChange={(e) => updateTargetOverride({ radius: e.target.value || undefined })}
                    className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2.5 font-mono text-xs text-ink-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="comp-px" className="ts-text ts-text--label ts-text--label-sm">
                    Horizontal Padding
                  </label>
                  <input
                    id="comp-px"
                    type="text"
                    placeholder="e.g. 1.25rem"
                    value={currentOverride.paddingX ?? ''}
                    onChange={(e) =>
                      updateTargetOverride({ paddingX: e.target.value || undefined })
                    }
                    className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2.5 font-mono text-xs text-ink-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="comp-scale" className="ts-text ts-text--label ts-text--label-sm">
                    Active Press Scale
                  </label>
                  <input
                    id="comp-scale"
                    type="text"
                    placeholder="e.g. 0.96"
                    value={currentOverride.activeScale ?? ''}
                    onChange={(e) =>
                      updateTargetOverride({ activeScale: e.target.value || undefined })
                    }
                    className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2.5 font-mono text-xs text-ink-primary"
                  />
                </div>
              </div>

              <div className="rounded-[var(--ts-radius-surface)] border border-border-subtle bg-canvas p-4">
                <Text role="caption" className="mb-3 block">
                  Isolated {targetMeta.label} Preview
                </Text>
                <ThemeScope componentOverrides={previewScopedOverrides}>
                  <div className="flex flex-wrap items-center gap-3">
                    {selectedTarget === 'button' && (
                      <>
                        <Button variant="solid">Solid Button</Button>
                        <Button variant="outline">Outline Button</Button>
                      </>
                    )}
                    {selectedTarget === 'input' && (
                      <input
                        type="text"
                        aria-label="Override preview input"
                        defaultValue="Custom styled input"
                        className="ts-input ts-input--md ts-input--outline"
                      />
                    )}
                    {selectedTarget === 'card' && (
                      <Card className="w-full max-w-sm">
                        <CardHeader>
                          <CardTitle>Scoped Card Preview</CardTitle>
                          <CardDescription>
                            Reflects --ts-comp-card-* variables live.
                          </CardDescription>
                        </CardHeader>
                      </Card>
                    )}
                    {selectedTarget === 'chart' && (
                      <MetricCard
                        label="Scoped Chart Card"
                        value="$48,200"
                        delta="+12.4%"
                        deltaTone="positive"
                      />
                    )}
                    {selectedTarget !== 'button' &&
                      selectedTarget !== 'input' &&
                      selectedTarget !== 'card' &&
                      selectedTarget !== 'chart' && (
                        <div className="rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-4 py-3 text-xs text-ink-primary">
                          Active CSS variables emitted for{' '}
                          <span className="font-mono">--ts-comp-{selectedTarget}-*</span> and synced
                          across the Live Playground.
                        </div>
                      )}
                  </div>
                </ThemeScope>
              </div>
            </Stack>
          </div>
        </CardContent>
      </Card>
    </Stack>
  );
}
