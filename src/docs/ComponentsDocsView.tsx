import { useMemo, useState } from 'react';
import { Button, Heading, SearchInput, Stack, Text } from '@tessera-ui/components';
import { ALL_BUILTIN_THEMES, getThemeInlineStyleVars } from '@tessera-ui/themes';
import { cx } from '@tessera-ui/utils';
import { CliCommandTabs, CodeBlock } from './CodeBlock.tsx';
import { PlaygroundEngine } from './PlaygroundEngine.tsx';
import { PREVIEW_REGISTRY } from './previewRegistry.tsx';
import { CATEGORY_LABELS, CATEGORY_ORDER, DOCS_COVERAGE } from './coverage.ts';
import { REGISTRY_BY_ID, REGISTRY_DOCS } from './registryData.ts';
import type { DocCompletenessStatus, RegistryItemDoc } from './types.ts';

export interface ComponentsDocsViewProps {
  selectedId: string;
  onSelectId: (id: string) => void;
  onOpenSection?: (section: 'playground' | 'api' | 'registry', targetId?: string) => void;
}

export function ComponentsDocsView({
  selectedId,
  onSelectId,
  onOpenSection,
}: ComponentsDocsViewProps) {
  const [sidebarQuery, setSidebarQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'preview' | DocCompletenessStatus>(
    'all',
  );
  const [codeLang, setCodeLang] = useState<'ts' | 'js'>('ts');
  const [installMode, setInstallMode] = useState<'cli' | 'package'>('cli');
  const [showCoverageModal, setShowCoverageModal] = useState(false);

  const filteredItems = useMemo(() => {
    const q = sidebarQuery.trim().toLowerCase();
    return REGISTRY_DOCS.filter((item) => {
      if (statusFilter === 'preview' && !item.documentation.checks.hasInteractivePreview) {
        return false;
      }
      if (
        (statusFilter === 'complete' ||
          statusFilter === 'partial' ||
          statusFilter === 'incomplete') &&
        item.documentation.completeness !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.exports.some((e) => e.toLowerCase().includes(q))
      );
    });
  }, [sidebarQuery, statusFilter]);

  const groupedItems = useMemo(() => {
    const groups = new Map<string, RegistryItemDoc[]>();
    for (const cat of CATEGORY_ORDER) groups.set(cat, []);
    for (const item of filteredItems) {
      const list = groups.get(item.category) ?? [];
      list.push(item);
      groups.set(item.category, list);
    }
    return Array.from(groups.entries()).filter(([, items]) => items.length > 0);
  }, [filteredItems]);

  const activeItem = REGISTRY_BY_ID.get(selectedId) ?? REGISTRY_DOCS[0]!;
  const hasPreview = Boolean(PREVIEW_REGISTRY[activeItem.id]);
  const builtinThemePreview =
    activeItem.category === 'themes' ? ALL_BUILTIN_THEMES[activeItem.id] : undefined;

  const relatedItems = useMemo(() => {
    return REGISTRY_DOCS.filter(
      (candidate) =>
        candidate.id !== activeItem.id &&
        (candidate.category === activeItem.category ||
          activeItem.dependencies.includes(candidate.id) ||
          candidate.dependencies.includes(activeItem.id)),
    ).slice(0, 6);
  }, [activeItem]);

  return (
    <div className="mx-auto grid max-w-[92rem] grid-cols-1 gap-8 px-6 py-8 lg:grid-cols-[280px_minmax(0,1fr)]">
      {/* Left Category & Component Sidebar */}
      <aside
        aria-label="Component documentation index"
        className="lg:sticky lg:top-20 lg:self-start"
      >
        <div className="mb-3 space-y-2">
          <SearchInput
            value={sidebarQuery}
            onChange={(e) => setSidebarQuery(e.target.value)}
            onClear={() => setSidebarQuery('')}
            placeholder="Filter 113 items..."
            size="sm"
            aria-label="Filter component documentation list"
          />
          <div className="flex flex-wrap gap-1">
            {(
              [
                ['all', `All (${DOCS_COVERAGE.totalRegistryItems})`],
                ['preview', `Interactive (${DOCS_COVERAGE.metrics.withInteractivePreview})`],
                ['complete', `Complete (${DOCS_COVERAGE.completeness.complete})`],
                ['partial', `Partial (${DOCS_COVERAGE.completeness.partial})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={cx(
                  'rounded-[var(--ts-radius-sm)] px-2 py-1 text-[11px] font-medium transition-colors tabular-nums',
                  statusFilter === key
                    ? 'bg-[var(--ts-accent-soft)] text-[var(--ts-ink-primary)]'
                    : 'text-[var(--ts-ink-muted)] hover:bg-[var(--ts-bg-hover)] hover:text-[var(--ts-ink-primary)]',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile select switcher */}
        <div className="mb-4 lg:hidden">
          <select
            aria-label="Choose registry component"
            value={activeItem.id}
            onChange={(e) => onSelectId(e.target.value)}
            className="w-full rounded-[var(--ts-radius-md)] border border-[var(--ts-border-default)] bg-[var(--ts-bg-surface)] px-3 py-2 text-sm text-[var(--ts-ink-primary)]"
          >
            {filteredItems.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({CATEGORY_LABELS[item.category] ?? item.category})
              </option>
            ))}
          </select>
        </div>

        <nav className="hidden max-h-[calc(100vh-12rem)] space-y-5 overflow-y-auto pr-2 lg:block">
          {groupedItems.length === 0 ? (
            <p className="py-4 text-xs text-[var(--ts-ink-muted)]">No matching registry items.</p>
          ) : (
            groupedItems.map(([cat, items]) => (
              <div key={cat}>
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[var(--ts-ink-muted)]">
                  <span>{CATEGORY_LABELS[cat] ?? cat}</span>
                  <span className="tabular-nums">{items.length}</span>
                </div>
                <ul className="space-y-0.5">
                  {items.map((item) => {
                    const selected = item.id === activeItem.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => onSelectId(item.id)}
                          aria-current={selected ? 'page' : undefined}
                          className={cx(
                            'flex w-full items-center justify-between gap-2 rounded-[var(--ts-radius-sm)] px-2.5 py-1.5 text-left text-xs transition-colors',
                            selected
                              ? 'bg-[var(--ts-accent-soft)] font-medium text-[var(--ts-ink-primary)]'
                              : 'text-[var(--ts-ink-secondary)] hover:bg-[var(--ts-bg-hover)] hover:text-[var(--ts-ink-primary)]',
                          )}
                        >
                          <span className="truncate">{item.name}</span>
                          {item.documentation.completeness !== 'complete' && (
                            <span
                              title={`Documentation status: ${item.documentation.completeness}`}
                              className="shrink-0 font-mono text-[10px] text-[var(--ts-ink-muted)]"
                            >
                              {item.documentation.completeness === 'incomplete'
                                ? 'draft'
                                : 'partial'}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </nav>
      </aside>

      {/* Main Documentation Content */}
      <article className="min-w-0">
        <header className="mb-6 border-b border-[var(--ts-border-subtle)] pb-6">
          {/* Unboxed clean metadata line (zero pill bloat) */}
          <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-[var(--ts-ink-muted)]">
            <span>{CATEGORY_LABELS[activeItem.category] ?? activeItem.category}</span>
            <span>·</span>
            <span>{activeItem.type}</span>
            <span>·</span>
            <span className="tabular-nums">v{activeItem.version}</span>
            <span>·</span>
            <span>{activeItem.channel}</span>
            <span>·</span>
            <span>{activeItem.compatibility.rscSafe ? 'RSC-safe' : 'Client component'}</span>
            <span>·</span>
            <span>motion: {activeItem.motionTier}</span>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="ts-docs-page-title mb-2.5">{activeItem.name}</h1>
              <Text size="md" tone="secondary" className="max-w-3xl leading-relaxed">
                {activeItem.description}
              </Text>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCoverageModal((v) => !v)}
                className="rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ts-ink-secondary)] transition-colors hover:border-[var(--ts-border-default)] hover:text-[var(--ts-ink-primary)]"
              >
                {showCoverageModal ? 'Hide Coverage Audit' : 'Coverage Audit'}
              </button>
              {hasPreview && onOpenSection && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onOpenSection('playground', activeItem.id)}
                >
                  Open in Full Playground
                </Button>
              )}
            </div>
          </div>

          {/* Honest Documentation Completeness Disclosure */}
          {activeItem.documentation.completeness !== 'complete' && (
            <div className="mt-4 rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-elevated)] px-3.5 py-2.5 text-xs text-[var(--ts-ink-secondary)]">
              <span className="font-semibold text-[var(--ts-ink-primary)]">
                Documentation Status: {activeItem.documentation.completeness}
              </span>{' '}
              — Auto-generated from TypeScript AST and registry manifest. Gaps detected:{' '}
              <span className="font-mono">{activeItem.documentation.missingFields.join(', ')}</span>
              .
            </div>
          )}
        </header>

        {/* Honest Repo-Wide Coverage Summary Drawer */}
        {showCoverageModal && (
          <section
            aria-label="Documentation coverage audit"
            className="mb-8 rounded-[var(--ts-radius-lg)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] p-5 sm:p-6"
          >
            <Heading level={2} size="md" className="mb-2">
              Empirical Documentation Coverage ({DOCS_COVERAGE.totalRegistryItems} Registry Entries)
            </Heading>
            <Text size="xs" tone="secondary" className="mb-5 leading-relaxed">
              Metrics measured directly from TypeScript AST and manifest files in{' '}
              <code className="font-mono">registry/</code>. Partial entries have AST-extracted
              signatures/props and installation instructions, while awaiting richer curated manifest
              examples or dedicated playground controls.
            </Text>
            <div className="grid grid-cols-2 gap-y-4 border-t border-[var(--ts-border-subtle)] pt-4 sm:grid-cols-4 sm:gap-x-4">
              <div>
                <div className="text-xs text-[var(--ts-ink-muted)]">Complete</div>
                <div className="mt-1 font-display text-xl font-bold tabular-nums">
                  {DOCS_COVERAGE.completeness.complete}
                </div>
              </div>
              <div className="sm:border-l sm:border-[var(--ts-border-subtle)] sm:pl-4">
                <div className="text-xs text-[var(--ts-ink-muted)]">Partial</div>
                <div className="mt-1 font-display text-xl font-bold tabular-nums">
                  {DOCS_COVERAGE.completeness.partial}
                </div>
              </div>
              <div className="sm:border-l sm:border-[var(--ts-border-subtle)] sm:pl-4">
                <div className="text-xs text-[var(--ts-ink-muted)]">Incomplete</div>
                <div className="mt-1 font-display text-xl font-bold tabular-nums">
                  {DOCS_COVERAGE.completeness.incomplete}
                </div>
              </div>
              <div className="sm:border-l sm:border-[var(--ts-border-subtle)] sm:pl-4">
                <div className="text-xs text-[var(--ts-ink-muted)]">Interactive Previews</div>
                <div className="mt-1 font-display text-xl font-bold tabular-nums">
                  {DOCS_COVERAGE.metrics.withInteractivePreview}
                </div>
              </div>
            </div>
          </section>
        )}

        <Stack gap="xl">
          {/* 1. Interactive Preview or Built-in Theme Swatch */}
          {hasPreview ? (
            <section>
              <Heading level={2} size="lg" className="mb-3">
                Interactive Preview &amp; Sandbox
              </Heading>
              <PlaygroundEngine componentId={activeItem.id} initialViewMode="split" />
            </section>
          ) : builtinThemePreview ? (
            <section className="rounded-[var(--ts-radius-lg)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] p-5">
              <Heading level={2} size="lg" className="mb-2">
                Theme Token Swatches ({builtinThemePreview.label})
              </Heading>
              <Text size="sm" tone="secondary" className="mb-4">
                {builtinThemePreview.description}
              </Text>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {(['light', 'dark'] as const).map((scheme) => {
                  const tok = getThemeInlineStyleVars(builtinThemePreview, scheme);
                  return (
                    <div
                      key={scheme}
                      className="rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)] p-4"
                      style={{ background: tok['--ts-bg-canvas'], color: tok['--ts-ink-primary'] }}
                    >
                      <div className="mb-2 font-mono text-xs uppercase">{scheme} mode</div>
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block h-6 w-6 rounded-[var(--ts-radius-sm)] border"
                          style={{
                            background: tok['--ts-bg-surface'],
                            borderColor: tok['--ts-border-default'],
                          }}
                          title="bg-surface"
                        />
                        <span
                          className="inline-block h-6 w-6 rounded-[var(--ts-radius-sm)] border"
                          style={{
                            background: tok['--ts-accent-solid'],
                            borderColor: tok['--ts-border-default'],
                          }}
                          title="accent-solid"
                        />
                        <span
                          className="inline-block h-6 w-6 rounded-[var(--ts-radius-sm)] border"
                          style={{
                            background: tok['--ts-accent-soft'],
                            borderColor: tok['--ts-border-default'],
                          }}
                          title="accent-soft"
                        />
                        <span className="ml-2 text-xs">{tok['--ts-ink-secondary']}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : (
            <section className="rounded-[var(--ts-radius-lg)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] p-5">
              <Heading level={2} size="md" className="mb-1">
                Non-Visual / Utility Registry Module
              </Heading>
              <Text size="sm" tone="secondary">
                <code className="font-mono">{activeItem.id}</code> exports runtime utilities, hooks,
                CSS tokens, or context helpers rather than a standalone visual canvas widget.
                Inspect its extracted TypeScript exports and import examples below.
              </Text>
            </section>
          )}

          {/* 2. Installation & Imports */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Heading level={2} size="lg">
                Installation &amp; Import
              </Heading>
              <div className="flex items-center rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-subtle)] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setInstallMode('cli')}
                  className={cx(
                    'rounded-[var(--ts-radius-xs)] px-2.5 py-1',
                    installMode === 'cli'
                      ? 'bg-[var(--ts-accent-soft)] font-medium text-[var(--ts-ink-primary)]'
                      : 'text-[var(--ts-ink-muted)]',
                  )}
                >
                  CLI (copy-source)
                </button>
                <button
                  type="button"
                  onClick={() => setInstallMode('package')}
                  className={cx(
                    'rounded-[var(--ts-radius-xs)] px-2.5 py-1',
                    installMode === 'package'
                      ? 'bg-[var(--ts-accent-soft)] font-medium text-[var(--ts-ink-primary)]'
                      : 'text-[var(--ts-ink-muted)]',
                  )}
                >
                  NPM Package
                </button>
              </div>
            </div>

            <CliCommandTabs
              label="Component installation commands"
              commands={
                installMode === 'cli'
                  ? activeItem.installCommands.cli
                  : activeItem.installCommands.package
              }
            />

            <CodeBlock
              filename="Import statement"
              language="ts"
              code={activeItem.importStatement}
            />
          </section>

          {/* 3. Usage Examples (TypeScript & JavaScript) */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Heading level={2} size="lg">
                Usage Examples
              </Heading>
              <div className="flex items-center rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-subtle)] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setCodeLang('ts')}
                  className={cx(
                    'rounded-[var(--ts-radius-xs)] px-2.5 py-1',
                    codeLang === 'ts'
                      ? 'bg-[var(--ts-accent-soft)] font-medium text-[var(--ts-ink-primary)]'
                      : 'text-[var(--ts-ink-muted)]',
                  )}
                >
                  TypeScript (.tsx)
                </button>
                <button
                  type="button"
                  onClick={() => setCodeLang('js')}
                  className={cx(
                    'rounded-[var(--ts-radius-xs)] px-2.5 py-1',
                    codeLang === 'js'
                      ? 'bg-[var(--ts-accent-soft)] font-medium text-[var(--ts-ink-primary)]'
                      : 'text-[var(--ts-ink-muted)]',
                  )}
                >
                  JavaScript (.jsx)
                </button>
              </div>
            </div>

            {activeItem.examples.map((ex) => (
              <div key={ex.title} className="space-y-2">
                <div className="text-xs text-[var(--ts-ink-muted)]">
                  <span className="font-medium text-[var(--ts-ink-primary)]">{ex.title}</span>
                  {ex.description ? ` — ${ex.description}` : ''}
                  {ex.source === 'derived' ? ' (auto-derived from AST exports)' : ''}
                </div>
                <CodeBlock
                  code={codeLang === 'ts' ? ex.tsCode : ex.jsCode}
                  language={codeLang === 'ts' ? 'tsx' : 'jsx'}
                  showLineNumbers
                />
              </div>
            ))}
          </section>

          {/* 4. AST-Extracted Props / API Table */}
          <section>
            <Heading level={2} size="lg" className="mb-3">
              Props &amp; API Reference ({activeItem.props.length})
            </Heading>
            {activeItem.props.length === 0 ? (
              <div className="rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] p-4 text-sm text-[var(--ts-ink-secondary)]">
                No component props interface declared for this item. Public exports:{' '}
                <code className="font-mono text-xs">
                  {activeItem.exports.length > 0 ? activeItem.exports.join(', ') : activeItem.id}
                </code>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-[var(--ts-radius-lg)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--ts-border-subtle)] bg-[var(--ts-bg-elevated)] text-[var(--ts-ink-muted)]">
                      <th className="px-4 py-2.5 font-semibold">Prop</th>
                      <th className="px-4 py-2.5 font-semibold">Type</th>
                      <th className="px-4 py-2.5 font-semibold">Default</th>
                      <th className="px-4 py-2.5 font-semibold">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ts-border-subtle)]">
                    {activeItem.props.map((prop) => (
                      <tr key={`${prop.sourceSymbol ?? ''}-${prop.name}`}>
                        <td className="px-4 py-2.5 align-top font-mono font-medium text-[var(--ts-ink-primary)]">
                          {prop.name}
                          {prop.required && (
                            <span className="ml-1 text-[var(--ts-status-danger-ink)]">*</span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 align-top font-mono text-[var(--ts-accent-ink)]">
                          {prop.type}
                        </td>
                        <td className="px-4 py-2.5 align-top font-mono text-[var(--ts-ink-muted)]">
                          {prop.defaultValue ?? '—'}
                        </td>
                        <td className="px-4 py-2.5 align-top text-[var(--ts-ink-secondary)]">
                          {prop.description ||
                            (prop.sourceSymbol ? `Defined on ${prop.sourceSymbol}` : '—')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* 5. Accessibility, Responsive, Theme & Motion Integration */}
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-[var(--ts-radius-lg)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] p-5">
              <Heading level={3} size="md" className="mb-2">
                Accessibility Notes
              </Heading>
              {activeItem.accessibilityNotes.length > 0 ? (
                <ul className="list-disc space-y-1.5 pl-4 text-sm text-[var(--ts-ink-secondary)]">
                  {activeItem.accessibilityNotes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              ) : (
                <Text size="sm" tone="muted">
                  No component-specific ARIA notes declared in registry manifest.
                </Text>
              )}
            </div>

            <div className="rounded-[var(--ts-radius-lg)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] p-5">
              <Heading level={3} size="md" className="mb-2">
                Runtime, Theme &amp; Motion Details
              </Heading>
              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--ts-ink-muted)]">Package &amp; Subpaths</dt>
                  <dd className="font-mono text-right text-[var(--ts-ink-primary)]">
                    {activeItem.subpaths.join(', ')}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--ts-ink-muted)]">Motion Integration</dt>
                  <dd className="font-mono text-right text-[var(--ts-ink-primary)]">
                    {activeItem.motionTier}
                    {activeItem.motionPreset ? ` (${activeItem.motionPreset})` : ''}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--ts-ink-muted)]">Tailwind &amp; CSS</dt>
                  <dd className="font-mono text-right text-[var(--ts-ink-primary)]">
                    {activeItem.compatibility.tailwindModes.join(' · ')}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--ts-ink-muted)]">Dependencies</dt>
                  <dd className="font-mono text-right text-[var(--ts-ink-primary)]">
                    {activeItem.dependencies.length > 0
                      ? activeItem.dependencies.join(', ')
                      : 'none'}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* 6. Related Components */}
          {relatedItems.length > 0 && (
            <section>
              <Heading level={2} size="lg" className="mb-3">
                Related Components &amp; Dependencies
              </Heading>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {relatedItems.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectId(rel.id)}
                    className="rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] p-3.5 text-left transition-colors hover:border-[var(--ts-border-default)]"
                  >
                    <div className="font-medium text-sm text-[var(--ts-ink-primary)]">
                      {rel.name}
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-xs text-[var(--ts-ink-secondary)]">
                      {rel.description}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </Stack>
      </article>
    </div>
  );
}
