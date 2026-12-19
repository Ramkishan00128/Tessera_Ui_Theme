import { useState } from 'react';
import { Badge, Button, Heading, Input, Stack, Text } from '@tessera-ui/components';
import {
  ArrowRightIcon,
  PlayIcon,
  SearchIcon,
  SlidersIcon,
  SparkIcon,
  TesseraMarkIcon,
} from '@tessera-ui/icons';
import { ALL_BUILTIN_THEMES, getThemeInlineStyleVars } from '@tessera-ui/themes';
import { cx } from '@tessera-ui/utils';
import { CliCommandTabs } from './CodeBlock.tsx';
import { DOCS_COVERAGE } from './coverage.ts';
import type { DocsSection } from './types.ts';

export interface OverviewViewProps {
  activeThemeId: string;
  onSelectThemeId: (themeId: string) => void;
  onNavigate: (section: DocsSection, targetId?: string) => void;
  onOpenSearch: () => void;
}

const FEATURED_THEMES = ['modern-light', 'midnight', 'aurora', 'editorial', 'minimal', 'glass'];

export function OverviewView({
  activeThemeId,
  onSelectThemeId,
  onNavigate,
  onOpenSearch,
}: OverviewViewProps) {
  const [btnVariant, setBtnVariant] = useState<'solid' | 'secondary' | 'outline' | 'ghost'>(
    'solid',
  );
  const [motionPulseKey, setMotionPulseKey] = useState(0);

  const totalThemes = Object.keys(ALL_BUILTIN_THEMES).length;

  return (
    <main className="w-full">
      {/* Hero Section with token-native subtle architectural grid & radial spotlight */}
      <section className="ts-docs-hero-bg border-b border-[var(--ts-border-subtle)]">
        <div className="ts-docs-hero-grid" aria-hidden="true" />
        <div className="relative mx-auto max-w-[92rem] px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
            {/* Editorial Headline & Primary Action Lockup */}
            <div className="min-w-0">
              <div className="mb-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-[var(--ts-ink-muted)] tabular-nums">
                <span className="font-medium text-[var(--ts-accent-ink)]">tessera-ui</span>
                <span aria-hidden="true">·</span>
                <span>v{DOCS_COVERAGE.registryVersion}</span>
                <span aria-hidden="true">·</span>
                <span>{DOCS_COVERAGE.totalPackages} packages</span>
                <span aria-hidden="true">·</span>
                <span>{DOCS_COVERAGE.totalRegistryItems} registry entries</span>
              </div>

              <h1 className="ts-docs-hero-title mb-5">
                Token-Native React UI Ecosystem
                <span className="ts-docs-hero-title-sub">Documentation &amp; Live Sandbox</span>
              </h1>

              <div className="mb-7 max-w-[40rem]">
                <Text size="lg" tone="secondary" className="leading-relaxed">
                  Accessible Radix-style primitives, OKLCH multi-theme tokens, and CSS-first physics
                  motion. Install modular{' '}
                  <code className="rounded-[var(--ts-radius-xs)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] px-1.5 py-0.5 font-mono text-[0.875em] text-[var(--ts-ink-primary)]">
                    @tessera-ui/*
                  </code>{' '}
                  packages or copy typed source into your repository with the CLI.
                </Text>
              </div>

              <div className="mb-8 flex flex-wrap items-center gap-2.5 sm:gap-3">
                <Button
                  size="lg"
                  variant="solid"
                  onClick={() => onNavigate('guides', 'installation')}
                >
                  <span>Get Started</span>
                  <ArrowRightIcon size={15} aria-hidden="true" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => onNavigate('playground', 'button')}
                >
                  Open Playground
                </Button>
                <button
                  type="button"
                  onClick={onOpenSearch}
                  className="inline-flex h-11 items-center gap-2 rounded-[var(--ts-radius-control)] px-3 text-sm font-medium text-[var(--ts-ink-secondary)] transition-colors hover:bg-[var(--ts-bg-muted)] hover:text-[var(--ts-ink-primary)]"
                >
                  <SearchIcon size={14} aria-hidden="true" />
                  <span>Search Docs</span>
                  <kbd aria-hidden="true" className="ts-docs-kbd hidden sm:inline-flex">
                    ⌘K
                  </kbd>
                </button>
              </div>

              <CliCommandTabs
                label="Quick Start Package Manager Commands"
                commands={{
                  npm: 'npx tessera-ui init && npx tessera-ui add button card data-table',
                  pnpm: 'pnpm dlx tessera-ui init && pnpm dlx tessera-ui add button card data-table',
                  yarn: 'yarn dlx tessera-ui init && yarn dlx tessera-ui add button card data-table',
                  bun: 'bunx tessera-ui init && bunx tessera-ui add button card data-table',
                }}
              />
            </div>

            {/* Live Interactive Overview Workbench (Single-Elevation, Hairline-Divided) */}
            <div className="ts-docs-workbench min-w-0 overflow-hidden">
              <div className="flex items-center justify-between border-b border-[var(--ts-border-subtle)] bg-[var(--ts-bg-elevated)]/80 px-5 py-3">
                <span className="font-mono text-xs font-medium text-[var(--ts-ink-primary)]">
                  Live Ecosystem Preview
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('components', 'button')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ts-accent-ink)] transition-colors hover:underline"
                >
                  <span>Component Specs</span>
                  <ArrowRightIcon size={12} aria-hidden="true" />
                </button>
              </div>

              <div className="divide-y divide-[var(--ts-border-subtle)]">
                {/* 01 Component State */}
                <div className="p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--ts-ink-secondary)]">
                      <span className="mr-1.5 font-mono text-[var(--ts-ink-muted)] tabular-nums">
                        01
                      </span>
                      Interactive Component State
                    </span>
                    <div
                      role="group"
                      aria-label="Button variant preview"
                      className="flex items-center gap-0.5 rounded-[var(--ts-radius-sm)] bg-[var(--ts-bg-muted)] p-0.5"
                    >
                      {(['solid', 'secondary', 'outline', 'ghost'] as const).map((v) => (
                        <button
                          key={v}
                          type="button"
                          aria-pressed={btnVariant === v}
                          onClick={() => setBtnVariant(v)}
                          className={cx(
                            'rounded-[var(--ts-radius-xs)] px-2 py-0.5 font-mono text-[11px] transition-colors',
                            btnVariant === v
                              ? 'bg-[var(--ts-bg-surface)] font-medium text-[var(--ts-ink-primary)] shadow-xs'
                              : 'text-[var(--ts-ink-muted)] hover:text-[var(--ts-ink-primary)]',
                          )}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Button variant={btnVariant} size="sm">
                      Deploy Release
                    </Button>
                    <Badge tone="success">WCAG AAA</Badge>
                    <Input
                      aria-label="Quick token filter preview"
                      placeholder="Quick token filter..."
                      className="min-w-0 flex-1 sm:max-w-[180px]"
                      size="sm"
                    />
                  </div>
                </div>

                {/* 02 Theme Switching */}
                <div className="p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--ts-ink-secondary)]">
                      <span className="mr-1.5 font-mono text-[var(--ts-ink-muted)] tabular-nums">
                        02
                      </span>
                      OKLCH Theme Presets ({totalThemes})
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('theme-studio')}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ts-accent-ink)] transition-colors hover:underline"
                    >
                      <SlidersIcon size={12} aria-hidden="true" />
                      <span>Theme Studio</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {FEATURED_THEMES.map((id) => {
                      const def = ALL_BUILTIN_THEMES[id];
                      if (!def) return null;
                      const lightVars = getThemeInlineStyleVars(def, 'light');
                      const darkVars = getThemeInlineStyleVars(def, 'dark');
                      const active = activeThemeId === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onSelectThemeId(id)}
                          className={cx(
                            'rounded-[var(--ts-radius-sm)] border p-2 text-left transition-colors',
                            active
                              ? 'border-[var(--ts-accent-solid)] bg-[var(--ts-accent-soft)]'
                              : 'border-[var(--ts-border-subtle)] bg-[var(--ts-bg-canvas)] hover:border-[var(--ts-border-default)]',
                          )}
                        >
                          <div className="mb-1.5 flex items-center gap-1">
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-full border border-black/10"
                              style={{ background: lightVars['--ts-accent-solid'] }}
                            />
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-full border border-white/15"
                              style={{ background: darkVars['--ts-bg-canvas'] }}
                            />
                          </div>
                          <div className="truncate text-[11px] font-medium text-[var(--ts-ink-primary)]">
                            {def.label}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 03 Motion Engine */}
                <div className="p-5">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--ts-ink-secondary)]">
                      <span className="mr-1.5 font-mono text-[var(--ts-ink-muted)] tabular-nums">
                        03
                      </span>
                      3-Tier Progressive Motion
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('motion-studio')}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ts-accent-ink)] transition-colors hover:underline"
                    >
                      <SparkIcon size={12} aria-hidden="true" />
                      <span>Motion Playground</span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-0.5">
                    <div
                      key={motionPulseKey}
                      data-motion-preset="tactilePress"
                      className="text-xs leading-relaxed text-[var(--ts-ink-secondary)]"
                    >
                      CSS spring variables + optional Framer / GSAP adapters
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setMotionPulseKey((k) => k + 1)}
                    >
                      <PlayIcon size={11} aria-hidden="true" />
                      <span>Replay</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Empirical Ecosystem Scale Strip (Unboxed Tabular Metrics) */}
          <div className="mt-12 grid grid-cols-2 gap-y-6 border-t border-[var(--ts-border-subtle)] pt-8 sm:grid-cols-4 sm:gap-x-6 lg:mt-16">
            {[
              { value: DOCS_COVERAGE.totalPackages, label: 'Modular npm packages' },
              { value: DOCS_COVERAGE.totalRegistryItems, label: 'Registry catalog entries' },
              {
                value: DOCS_COVERAGE.totalApiSymbols.toLocaleString(),
                label: 'Exported API symbols',
              },
              {
                value: DOCS_COVERAGE.totalPropsExtracted.toLocaleString(),
                label: 'AST-extracted props',
              },
            ].map((stat, idx) => (
              <div
                key={stat.label}
                className={cx(
                  'min-w-0',
                  idx > 0 && 'sm:border-l sm:border-[var(--ts-border-subtle)] sm:pl-6',
                )}
              >
                <div className="font-display text-2xl font-bold tracking-tight text-[var(--ts-ink-primary)] tabular-nums sm:text-3xl">
                  {stat.value}
                </div>
                <div className="mt-1 text-xs text-[var(--ts-ink-muted)]">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="mx-auto max-w-[92rem] px-4 py-14 sm:px-6 sm:py-16">
        {/* Asymmetric Documentation Bento Ecosystem */}
        <section className="mb-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-2 font-mono text-xs text-[var(--ts-accent-ink)]">
                Platform Architecture
              </div>
              <Heading level={2} size="xl" className="tracking-tight">
                Explore the Documentation Ecosystem
              </Heading>
            </div>
            <Text size="sm" tone="secondary" className="max-w-md">
              Every reference surface is synchronized directly with package exports, TypeScript AST
              signatures, and registry schema manifests.
            </Text>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Marquee Row: 7 / 5 Asymmetric Split */}
            <article className="ts-docs-tile flex flex-col justify-between p-6 sm:p-7 lg:col-span-7">
              <div>
                <div className="mb-4 flex items-center justify-between font-mono text-xs text-[var(--ts-ink-muted)] tabular-nums">
                  <span>01 · Core Reference</span>
                  <span>{DOCS_COVERAGE.totalRegistryItems} cataloged items</span>
                </div>
                <Heading level={3} size="lg" className="mb-2">
                  Component Documentation
                </Heading>
                <Text size="sm" tone="secondary" className="max-w-xl leading-relaxed">
                  AST-extracted TypeScript prop tables, TS/JS usage examples, CLI and package
                  installation tabs, accessibility contracts, and scoped live previews across every
                  primitive and composite component.
                </Text>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button
                  variant="solid"
                  size="sm"
                  onClick={() => onNavigate('components', 'button')}
                >
                  <span>Browse Components</span>
                  <ArrowRightIcon size={13} aria-hidden="true" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => onNavigate('registry')}>
                  Inspect Registry Schema
                </Button>
              </div>
            </article>

            <article className="ts-docs-tile flex flex-col justify-between p-6 sm:p-7 lg:col-span-5">
              <div>
                <div className="mb-4 flex items-center justify-between font-mono text-xs text-[var(--ts-ink-muted)] tabular-nums">
                  <span>02 · Live Sandbox</span>
                  <span>{DOCS_COVERAGE.metrics.withInteractivePreview} interactive presets</span>
                </div>
                <Heading level={3} size="lg" className="mb-2">
                  Playground &amp; JSX Editor
                </Heading>
                <Text size="sm" tone="secondary" className="leading-relaxed">
                  Responsive Desktop, Tablet, and Mobile viewport frames with scoped theme and
                  light/dark switches and safe zero-eval JSX editing right in the browser.
                </Text>
              </div>
              <div className="mt-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onNavigate('playground', 'button')}
                >
                  <span>Launch Playground</span>
                  <ArrowRightIcon size={13} aria-hidden="true" />
                </Button>
              </div>
            </article>

            {/* Secondary Row: Balanced 4 / 4 / 4 */}
            {[
              {
                index: '03',
                title: 'Getting Started Guides',
                meta: '15 setup guides',
                desc: 'Framework instructions for React + Vite, Next.js App & Pages Router, Tailwind v3/v4, JS/TS, and CLI upgrades.',
                cta: 'Read Guides',
                action: () => onNavigate('guides', 'installation'),
              },
              {
                index: '04',
                title: 'API Reference',
                meta: `${DOCS_COVERAGE.totalPackages} npm packages`,
                desc: 'Search every exported component, hook, utility, token generator, theme helper, motion preset, and CLI API.',
                cta: 'Search API',
                action: () => onNavigate('api'),
              },
              {
                index: '05',
                title: 'Registry Explorer',
                meta: 'Schema v2.0.0',
                desc: 'Inspect transitive dependencies, peer npm packages, file targets, and copy-ready CLI installation commands.',
                cta: 'Explore Registry',
                action: () => onNavigate('registry'),
              },
            ].map((tile) => (
              <article
                key={tile.title}
                className="ts-docs-tile flex flex-col justify-between p-6 lg:col-span-4"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between font-mono text-xs text-[var(--ts-ink-muted)] tabular-nums">
                    <span>{tile.index}</span>
                    <span>{tile.meta}</span>
                  </div>
                  <Heading level={3} size="md" className="mb-2">
                    {tile.title}
                  </Heading>
                  <Text size="sm" tone="secondary" className="leading-relaxed">
                    {tile.desc}
                  </Text>
                </div>
                <div className="mt-6">
                  <Button variant="outline" size="sm" onClick={tile.action}>
                    <span>{tile.cta}</span>
                    <ArrowRightIcon size={13} aria-hidden="true" />
                  </Button>
                </div>
              </article>
            ))}

            {/* Feature Banner Row: Theme Studio & Motion */}
            <article className="ts-docs-tile flex flex-col justify-between gap-6 p-6 sm:p-7 md:flex-row md:items-center lg:col-span-12">
              <div className="max-w-2xl">
                <div className="mb-2 font-mono text-xs text-[var(--ts-ink-muted)] tabular-nums">
                  06 · Visual Systems · {totalThemes} built-in themes · 3 motion tiers
                </div>
                <Heading level={3} size="lg" className="mb-2">
                  Theme Studio &amp; Motion Engine
                </Heading>
                <Text size="sm" tone="secondary" className="leading-relaxed">
                  Customize OKLCH color ramps, typography scales, radii, density, and shadows
                  visually. Audit WCAG contrast ratios, export CSS/JSON/TypeScript presets, and tune
                  interruptible spring physics.
                </Text>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <Button variant="outline" size="sm" onClick={() => onNavigate('motion-studio')}>
                  <SparkIcon size={13} aria-hidden="true" />
                  <span>Motion Playground</span>
                </Button>
                <Button variant="solid" size="sm" onClick={() => onNavigate('theme-studio')}>
                  <SlidersIcon size={13} aria-hidden="true" />
                  <span>Open Theme Studio</span>
                </Button>
              </div>
            </article>
          </div>
        </section>

        {/* Engineering Differentiators (Open Architectural Band) */}
        <section className="border-t border-[var(--ts-border-subtle)] pt-12">
          <div className="mb-8">
            <div className="mb-2 font-mono text-xs text-[var(--ts-ink-muted)]">
              Built for Production Teams
            </div>
            <Heading level={2} size="lg">
              Engineering Differentiators
            </Heading>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
            <Stack gap="xs">
              <div className="font-mono text-xs text-[var(--ts-accent-ink)] tabular-nums">01</div>
              <Text weight="semibold" size="md">
                Dual Package + Source Distribution
              </Text>
              <Text size="sm" tone="secondary" className="leading-relaxed">
                Use clean tree-shakeable ESM packages with subpath imports or run{' '}
                <code className="font-mono text-xs text-[var(--ts-ink-primary)]">
                  tessera-ui add
                </code>{' '}
                to own source files with checksum lockfiles.
              </Text>
            </Stack>
            <Stack gap="xs">
              <div className="font-mono text-xs text-[var(--ts-accent-ink)] tabular-nums">02</div>
              <Text weight="semibold" size="md">
                AST-Verified API Contracts
              </Text>
              <Text size="sm" tone="secondary" className="leading-relaxed">
                Every prop table, subpath export, and coverage count on this documentation site is
                generated directly from TypeScript AST and registry manifests.
              </Text>
            </Stack>
            <Stack gap="xs">
              <div className="font-mono text-xs text-[var(--ts-accent-ink)] tabular-nums">03</div>
              <Text weight="semibold" size="md">
                Accessibility &amp; Reduced Motion First
              </Text>
              <Text size="sm" tone="secondary" className="leading-relaxed">
                Built on roving focus, FocusScope, ARIA semantics, keyboard navigation, and
                automatic{' '}
                <code className="font-mono text-xs text-[var(--ts-ink-primary)]">
                  prefers-reduced-motion
                </code>{' '}
                respect.
              </Text>
            </Stack>
          </div>
        </section>

        {/* Quiet Platform Footer */}
        <footer className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-[var(--ts-border-subtle)] pt-8 text-xs text-[var(--ts-ink-muted)]">
          <div className="flex items-center gap-2.5">
            <TesseraMarkIcon size={16} aria-hidden="true" />
            <span className="font-medium text-[var(--ts-ink-primary)]">Tessera UI</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">v{DOCS_COVERAGE.registryVersion}</span>
          </div>
          <nav
            aria-label="Footer documentation links"
            className="flex flex-wrap items-center gap-5"
          >
            {(
              [
                ['guides', 'Guides'],
                ['components', 'Components'],
                ['playground', 'Playground'],
                ['api', 'API Reference'],
                ['registry', 'Registry'],
                ['theme-studio', 'Theme Studio'],
              ] as const
            ).map(([target, label]) => (
              <a
                key={target}
                href={`#${target}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(target);
                }}
                className="transition-colors hover:text-[var(--ts-ink-primary)]"
              >
                {label}
              </a>
            ))}
          </nav>
        </footer>
      </div>
    </main>
  );
}
