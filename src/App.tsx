/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Text, ToastProvider, TooltipProvider } from '@tessera-ui/components';
import { TesseraProvider } from '@tessera-ui/core';
import {
  CloseIcon,
  MenuIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
  TesseraMarkIcon,
} from '@tessera-ui/icons';
import { TesseraMotionProvider, type MotionAdapter } from '@tessera-ui/motion';
import {
  ALL_BUILTIN_THEMES,
  LocalStorageThemeAdapter,
  applyThemeToDocument,
  getThemeInlineStyleVars,
  resolveColorScheme,
  subscribeSystemColorScheme,
  type ThemeDefinition,
  type ThemeStudioPersistedState,
} from '@tessera-ui/themes';
import { cx } from '@tessera-ui/utils';
import type { PlaygroundMotionState } from './components/MotionPlayground.tsx';
import { DOCS_COVERAGE } from './docs/coverage.ts';
import { OverviewView } from './docs/OverviewView.tsx';
import type { DocsSection } from './docs/types.ts';

const MotionCatalog = lazy(() =>
  import('./components/MotionCatalog.tsx').then((m) => ({ default: m.MotionCatalog })),
);
const MotionPlayground = lazy(() =>
  import('./components/MotionPlayground.tsx').then((m) => ({ default: m.MotionPlayground })),
);
const ThemeStudio = lazy(() =>
  import('./components/ThemeStudio.tsx').then((m) => ({ default: m.ThemeStudio })),
);
const ApiReferenceView = lazy(() =>
  import('./docs/ApiReferenceView.tsx').then((m) => ({ default: m.ApiReferenceView })),
);
const ComponentsDocsView = lazy(() =>
  import('./docs/ComponentsDocsView.tsx').then((m) => ({ default: m.ComponentsDocsView })),
);
const GuidesView = lazy(() =>
  import('./docs/GuidesView.tsx').then((m) => ({ default: m.GuidesView })),
);
const PlaygroundEngine = lazy(() =>
  import('./docs/PlaygroundEngine.tsx').then((m) => ({ default: m.PlaygroundEngine })),
);
const RegistryExplorerView = lazy(() =>
  import('./docs/RegistryExplorerView.tsx').then((m) => ({ default: m.RegistryExplorerView })),
);
const SearchDialog = lazy(() =>
  import('./docs/SearchDialog.tsx').then((m) => ({ default: m.SearchDialog })),
);

function SectionLoadingFallback({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto max-w-[92rem] px-6 py-12 text-sm text-[var(--ts-ink-muted)]"
    >
      Loading {label}...
    </div>
  );
}

function isSafeExternalFontUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' && parsed.hostname === 'fonts.googleapis.com') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

type ExtendedSection = DocsSection | 'motion-catalog';

const DEFAULT_MOTION_STATE: PlaygroundMotionState = {
  preset: 'spring',
  duration: 300,
  delay: 0,
  easing: 'gentleSpring',
  stiffness: 360,
  damping: 26,
  trigger: 'mount',
  enabled: true,
  reducedMotion: 'user',
  useFramerAdapter: true,
};

const TOP_NAV_ITEMS: Array<{ id: DocsSection; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'guides', label: 'Guides' },
  { id: 'components', label: 'Components' },
  { id: 'playground', label: 'Playground' },
  { id: 'api', label: 'Ecosystem' },
];

const ECOSYSTEM_SUB_TABS: Array<{ id: ExtendedSection; label: string }> = [
  { id: 'api', label: 'API Reference' },
  { id: 'registry', label: `Registry (${DOCS_COVERAGE.totalRegistryItems})` },
  { id: 'theme-studio', label: 'Theme Studio' },
  { id: 'motion-studio', label: 'Motion Playground' },
  { id: 'motion-catalog', label: 'Motion Catalog' },
];

function isEcosystemSection(section: ExtendedSection): boolean {
  return (
    section === 'api' ||
    section === 'registry' ||
    section === 'theme-studio' ||
    section === 'motion-studio' ||
    section === 'motion-catalog'
  );
}

export default function App() {
  const storageAdapter = useMemo(() => new LocalStorageThemeAdapter(), []);
  const [persistedState, setPersistedState] = useState<ThemeStudioPersistedState>(() =>
    storageAdapter.load(),
  );

  const [activeDraft, setActiveDraft] = useState<ThemeDefinition>(() => {
    const customMatch = persistedState.customThemes.find(
      (t) => t.id === persistedState.activeThemeId,
    );
    return (
      customMatch ??
      ALL_BUILTIN_THEMES[persistedState.activeThemeId] ??
      ALL_BUILTIN_THEMES['modern-light']!
    );
  });

  const [section, setSection] = useState<ExtendedSection>('overview');
  const [activeGuideId, setActiveGuideId] = useState<string>('installation');
  const [activeComponentId, setActiveComponentId] = useState<string>('button');
  const [playgroundComponentId, setPlaygroundComponentId] = useState<string>('button');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [motionState, setMotionState] = useState<PlaygroundMotionState>(DEFAULT_MOTION_STATE);
  const [loadedFramerAdapter, setLoadedFramerAdapter] = useState<MotionAdapter | null>(null);
  const [systemScheme, setSystemScheme] = useState<'light' | 'dark'>(() =>
    resolveColorScheme('system'),
  );

  useEffect(() => {
    return subscribeSystemColorScheme((next) => {
      setSystemScheme(next);
    });
  }, []);

  useEffect(() => {
    if (!motionState.useFramerAdapter || loadedFramerAdapter) return;
    let cancelled = false;
    void import('@tessera-ui/motion/framer')
      .then((mod) => {
        if (!cancelled) {
          setLoadedFramerAdapter(mod.framerAdapter);
        }
      })
      .catch(() => {
        // Fallback gracefully to CSS-first motion tier if optional adapter chunk is unavailable.
      });
    return () => {
      cancelled = true;
    };
  }, [motionState.useFramerAdapter, loadedFramerAdapter]);

  // Global Cmd/Ctrl + K shortcut for Documentation Search
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handlePersistedStateChange = useCallback(
    (next: ThemeStudioPersistedState) => {
      setPersistedState(next);
      storageAdapter.save(next);
    },
    [storageAdapter],
  );

  const handleQuickSelectThemeId = useCallback(
    (themeId: string) => {
      const def = ALL_BUILTIN_THEMES[themeId];
      if (!def) return;
      setActiveDraft(def);
      handlePersistedStateChange({
        ...persistedState,
        activeThemeId: themeId,
      });
    },
    [handlePersistedStateChange, persistedState],
  );

  const navigateTo = useCallback((nextSection: ExtendedSection, targetId?: string) => {
    setSection(nextSection);
    setMobileMenuOpen(false);
    if (nextSection === 'guides' && targetId) {
      setActiveGuideId(targetId);
    } else if (nextSection === 'components' && targetId) {
      setActiveComponentId(targetId);
    } else if (nextSection === 'playground' && targetId) {
      setPlaygroundComponentId(targetId);
    }
  }, []);

  const effectiveScheme: 'light' | 'dark' =
    persistedState.colorScheme === 'system' ? systemScheme : persistedState.colorScheme;

  const inlineVars = useMemo(
    () => getThemeInlineStyleVars(activeDraft, effectiveScheme),
    [activeDraft, effectiveScheme],
  );

  useEffect(() => {
    applyThemeToDocument(activeDraft, effectiveScheme);
  }, [activeDraft, effectiveScheme]);

  // Load theme's external web font stylesheet safely if configured
  useEffect(() => {
    const safeUrl = isSafeExternalFontUrl(activeDraft.typography?.externalFontUrl);
    if (!safeUrl || typeof document === 'undefined') return;
    const linkId = 'tessera-studio-external-font';
    let link = document.getElementById(linkId) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    link.href = safeUrl;
  }, [activeDraft.typography?.externalFontUrl]);

  const themeMotion = activeDraft.motion;
  const resolvedMotionEnabled =
    section === 'motion-studio'
      ? motionState.enabled
      : themeMotion?.intensity === 'none'
        ? false
        : motionState.enabled;
  const resolvedMotionPreset =
    section === 'motion-studio' ? motionState.preset : (themeMotion?.preset ?? motionState.preset);
  const resolvedReducedMotion =
    section === 'motion-studio'
      ? motionState.reducedMotion
      : (themeMotion?.reducedMotion ?? motionState.reducedMotion);
  const resolvedDuration =
    section === 'motion-studio'
      ? motionState.duration
      : Math.round(
          (themeMotion?.durationBase ?? 200) *
            (themeMotion?.intensity === 'none'
              ? 0
              : (themeMotion?.durationScale ??
                (themeMotion?.intensity === 'subtle'
                  ? 0.75
                  : themeMotion?.intensity === 'expressive'
                    ? 1.2
                    : 1))),
        );

  const surfaceVariant = activeDraft.config.backdropBlur !== '0px' ? 'glass' : 'default';

  return (
    <TesseraProvider
      theme={activeDraft.id}
      colorScheme={effectiveScheme}
      density={activeDraft.config.density}
      tokens={inlineVars}
      componentOverrides={activeDraft.componentOverrides}
    >
      <TesseraMotionProvider
        adapter={motionState.useFramerAdapter ? loadedFramerAdapter : null}
        enabled={resolvedMotionEnabled}
        reducedMotion={resolvedReducedMotion}
        preset={resolvedMotionPreset}
        config={{
          duration: resolvedDuration,
          delay: motionState.delay,
          easing: themeMotion?.easing ?? motionState.easing,
          stiffness: themeMotion?.stiffness ?? motionState.stiffness,
          damping: themeMotion?.damping ?? motionState.damping,
          trigger: motionState.trigger,
        }}
      >
        <TooltipProvider>
          <ToastProvider>
            <div className="min-h-screen bg-canvas text-ink-primary transition-colors">
              <a
                href="#docs-main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[var(--ts-radius-sm)] focus:bg-[var(--ts-bg-surface)] focus:px-3 focus:py-2 focus:text-sm focus:shadow-lg"
              >
                Skip to main content
              </a>

              {/* Strict 1-Row 3-Zone Top Navigation Bar */}
              <header className="ts-docs-header sticky top-0 z-30 border-b border-[var(--ts-border-subtle)]">
                <div className="mx-auto flex h-16 max-w-[92rem] items-center justify-between gap-2 px-4 lg:gap-4 lg:px-6">
                  {/* Zone 1: Brand Wordmark + Mobile Menu Trigger */}
                  <div className="flex shrink-0 items-center gap-2 lg:gap-2.5">
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen((v) => !v)}
                      aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                      aria-expanded={mobileMenuOpen}
                      className="rounded-[var(--ts-radius-sm)] p-1.5 text-ink-secondary transition-colors hover:bg-[var(--ts-bg-muted)] hover:text-ink-primary md:hidden"
                    >
                      {mobileMenuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
                    </button>
                    <a
                      href="#overview"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo('overview');
                      }}
                      className="flex shrink-0 items-center gap-2 whitespace-nowrap text-[15px] font-semibold tracking-tight text-ink-primary lg:gap-2.5"
                    >
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-elevated)] text-[var(--ts-accent-ink)]">
                        <TesseraMarkIcon size={16} aria-hidden="true" />
                      </span>
                      <span>Tessera UI</span>
                    </a>
                  </div>

                  {/* Zone 2: 5 Primary Single-Line Links */}
                  <nav
                    aria-label="Primary documentation navigation"
                    className="hidden h-full items-center gap-0.5 md:flex lg:gap-1"
                  >
                    {TOP_NAV_ITEMS.map((item) => {
                      const active =
                        item.id === 'api' ? isEcosystemSection(section) : section === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => navigateTo(item.id)}
                          aria-current={active ? 'page' : undefined}
                          className={cx(
                            'relative flex h-full shrink-0 items-center whitespace-nowrap px-2 text-sm font-medium transition-colors lg:px-3.5',
                            active
                              ? 'text-ink-primary after:absolute after:inset-x-2 after:bottom-0 after:h-[2px] after:rounded-full after:bg-[var(--ts-accent-solid)] lg:after:inset-x-3'
                              : 'text-ink-secondary hover:text-ink-primary',
                          )}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </nav>

                  {/* Zone 3: Search (⌘K) + Light/Dark Actions */}
                  <div className="flex shrink-0 items-center gap-1.5 lg:gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSearchOpen(true)}
                      aria-keyshortcuts="Meta+K Control+K"
                      className="bg-[var(--ts-bg-canvas)]/70"
                    >
                      <SearchIcon size={14} aria-hidden="true" />
                      <span className="sr-only sm:not-sr-only sm:inline whitespace-nowrap">
                        Search
                      </span>
                      <kbd aria-hidden="true" className="ts-docs-kbd hidden lg:inline-flex">
                        ⌘K
                      </kbd>
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={
                        effectiveScheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
                      }
                      onClick={() =>
                        handlePersistedStateChange({
                          ...persistedState,
                          colorScheme: effectiveScheme === 'dark' ? 'light' : 'dark',
                        })
                      }
                    >
                      {effectiveScheme === 'dark' ? (
                        <SunIcon size={15} aria-hidden="true" />
                      ) : (
                        <MoonIcon size={15} aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Mobile Collapsible Nav Drawer */}
                {mobileMenuOpen && (
                  <nav
                    aria-label="Mobile navigation"
                    className="border-t border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] px-4 py-3 sm:px-6 md:hidden"
                  >
                    <div className="flex flex-col gap-1">
                      {TOP_NAV_ITEMS.map((item) => {
                        const active =
                          item.id === 'api' ? isEcosystemSection(section) : section === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => navigateTo(item.id)}
                            aria-current={active ? 'page' : undefined}
                            className={cx(
                              'rounded-[var(--ts-radius-sm)] px-3 py-2 text-left text-sm font-medium transition-colors',
                              active
                                ? 'bg-[var(--ts-accent-soft)] text-ink-primary'
                                : 'text-ink-primary hover:bg-[var(--ts-bg-muted)]',
                            )}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                      <div className="my-1.5 border-t border-[var(--ts-border-subtle)]" />
                      {ECOSYSTEM_SUB_TABS.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => navigateTo(sub.id)}
                          className={cx(
                            'rounded-[var(--ts-radius-sm)] px-3 py-1.5 text-left text-xs transition-colors',
                            section === sub.id
                              ? 'bg-[var(--ts-accent-soft)] font-medium text-ink-primary'
                              : 'text-ink-secondary hover:bg-[var(--ts-bg-muted)] hover:text-ink-primary',
                          )}
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  </nav>
                )}

                {/* Contextual Sub-Navigation inside Ecosystem / Studios */}
                {isEcosystemSection(section) && (
                  <div className="border-t border-[var(--ts-border-subtle)] bg-[var(--ts-bg-canvas)]/85">
                    <nav
                      aria-label="Ecosystem and Studios navigation"
                      className="mx-auto flex max-w-[92rem] items-center gap-1 overflow-x-auto px-4 sm:px-6"
                    >
                      {ECOSYSTEM_SUB_TABS.map((sub) => {
                        const active = section === sub.id;
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => navigateTo(sub.id)}
                            aria-current={active ? 'page' : undefined}
                            className={cx(
                              'relative shrink-0 whitespace-nowrap px-3 py-2.5 text-xs font-medium transition-colors',
                              active
                                ? 'text-ink-primary after:absolute after:inset-x-2 after:bottom-0 after:h-[2px] after:rounded-full after:bg-[var(--ts-accent-solid)]'
                                : 'text-ink-secondary hover:text-ink-primary',
                            )}
                          >
                            {sub.label}
                          </button>
                        );
                      })}
                    </nav>
                  </div>
                )}
              </header>

              <div id="docs-main-content" tabIndex={-1}>
                {section === 'overview' && (
                  <OverviewView
                    activeThemeId={activeDraft.id}
                    onSelectThemeId={handleQuickSelectThemeId}
                    onNavigate={navigateTo}
                    onOpenSearch={() => setSearchOpen(true)}
                  />
                )}

                {section === 'guides' && (
                  <Suspense fallback={<SectionLoadingFallback label="getting started guides" />}>
                    <GuidesView
                      activeGuideId={activeGuideId}
                      onSelectGuide={setActiveGuideId}
                      onOpenSection={(target) => navigateTo(target)}
                    />
                  </Suspense>
                )}

                {section === 'components' && (
                  <Suspense fallback={<SectionLoadingFallback label="component documentation" />}>
                    <ComponentsDocsView
                      selectedId={activeComponentId}
                      onSelectId={setActiveComponentId}
                      onOpenSection={(target, targetId) => navigateTo(target, targetId)}
                    />
                  </Suspense>
                )}

                {section === 'playground' && (
                  <main className="mx-auto max-w-[92rem] px-4 py-8 sm:px-6 sm:py-10">
                    <header className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--ts-border-subtle)] pb-6">
                      <div>
                        <div className="mb-2 font-mono text-xs text-[var(--ts-accent-ink)] tabular-nums">
                          Interactive Sandbox · {DOCS_COVERAGE.metrics.withInteractivePreview}{' '}
                          components with configurable presets
                        </div>
                        <h1 className="ts-docs-page-title mb-2">
                          Component Playground &amp; Live JSX Editor
                        </h1>
                        <Text size="sm" tone="secondary" className="max-w-2xl leading-relaxed">
                          Adjust props, toggle themes or viewport sizes, and edit live JSX cleanly
                          in the browser without server code execution.
                        </Text>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigateTo('components', playgroundComponentId)}
                        >
                          View Component Docs
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => navigateTo('motion-studio')}
                        >
                          Motion Playground
                        </Button>
                      </div>
                    </header>

                    <Suspense fallback={<SectionLoadingFallback label="interactive playground" />}>
                      <PlaygroundEngine
                        componentId={playgroundComponentId}
                        initialViewMode="split"
                        allowComponentSwitch
                        onSelectComponent={setPlaygroundComponentId}
                      />
                    </Suspense>
                  </main>
                )}

                {section === 'api' && (
                  <Suspense fallback={<SectionLoadingFallback label="API reference" />}>
                    <ApiReferenceView />
                  </Suspense>
                )}

                {section === 'registry' && (
                  <Suspense fallback={<SectionLoadingFallback label="registry explorer" />}>
                    <RegistryExplorerView onNavigate={navigateTo} />
                  </Suspense>
                )}

                {section === 'theme-studio' && (
                  <Suspense fallback={<SectionLoadingFallback label="Theme Studio" />}>
                    <ThemeStudio
                      persistedState={persistedState}
                      onPersistedStateChange={handlePersistedStateChange}
                      activeDraft={activeDraft}
                      onDraftChange={setActiveDraft}
                    />
                  </Suspense>
                )}

                {section === 'motion-studio' && (
                  <Suspense fallback={<SectionLoadingFallback label="Motion Playground" />}>
                    <MotionPlayground
                      state={motionState}
                      onChange={setMotionState}
                      onReset={() => setMotionState(DEFAULT_MOTION_STATE)}
                      surfaceVariant={surfaceVariant}
                    />
                  </Suspense>
                )}

                {section === 'motion-catalog' && (
                  <Suspense fallback={<SectionLoadingFallback label="Motion Catalog" />}>
                    <MotionCatalog surfaceVariant={surfaceVariant} />
                  </Suspense>
                )}
              </div>

              {searchOpen && (
                <Suspense fallback={null}>
                  <SearchDialog
                    open={searchOpen}
                    onClose={() => setSearchOpen(false)}
                    onSelectResult={navigateTo}
                  />
                </Suspense>
              )}
            </div>
          </ToastProvider>
        </TooltipProvider>
      </TesseraMotionProvider>
    </TesseraProvider>
  );
}
