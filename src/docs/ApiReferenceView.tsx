import { useMemo, useState } from 'react';
import { SearchInput, Stack, Text } from '@tessera-ui/components';
import { cx } from '@tessera-ui/utils';
import { API_REFERENCE_PACKAGES } from './apiReferenceData.ts';
import { DOCS_COVERAGE } from './coverage.ts';
import type { ApiSymbolDoc } from './types.ts';

export function ApiReferenceView() {
  const [selectedPkg, setSelectedPkg] = useState<string>('all');
  const [kindFilter, setKindFilter] = useState<string>('all');
  const [query, setQuery] = useState('');

  const filteredSymbols = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out: ApiSymbolDoc[] = [];

    for (const pkg of API_REFERENCE_PACKAGES) {
      if (selectedPkg !== 'all' && pkg.name !== selectedPkg) continue;
      for (const sym of pkg.symbols) {
        if (kindFilter !== 'all' && sym.kind !== kindFilter) continue;
        if (
          q &&
          !sym.name.toLowerCase().includes(q) &&
          !sym.signature.toLowerCase().includes(q) &&
          !sym.packageName.toLowerCase().includes(q) &&
          !sym.description.toLowerCase().includes(q)
        ) {
          continue;
        }
        out.push(sym);
      }
    }
    return out;
  }, [selectedPkg, kindFilter, query]);

  const activePkgMeta =
    selectedPkg !== 'all' ? API_REFERENCE_PACKAGES.find((p) => p.name === selectedPkg) : undefined;

  return (
    <div className="mx-auto max-w-[92rem] px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-8 border-b border-[var(--ts-border-subtle)] pb-7">
        <div className="mb-2 font-mono text-xs text-[var(--ts-accent-ink)] tabular-nums">
          AST-Generated API Reference · {DOCS_COVERAGE.totalPackages} Packages ·{' '}
          {DOCS_COVERAGE.totalApiSymbols} Exported Symbols · {DOCS_COVERAGE.totalPropsExtracted}{' '}
          Extracted Props
        </div>
        <h1 className="ts-docs-page-title mb-2.5">Monorepo API Reference</h1>
        <Text size="md" tone="secondary" className="max-w-3xl leading-relaxed">
          Search every public React component, primitive, hook, utility, token map, theme helper,
          motion preset, and CLI/registry module exported across all 15 workspace packages.
        </Text>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[270px_minmax(0,1fr)]">
        {/* Package Selector Sidebar */}
        <aside aria-label="Workspace package list" className="lg:sticky lg:top-20 lg:self-start">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setSelectedPkg('all')}
              className={cx(
                'flex w-full items-center justify-between rounded-[var(--ts-radius-sm)] px-3 py-2 text-left text-xs transition-colors',
                selectedPkg === 'all'
                  ? 'bg-[var(--ts-accent-soft)] font-semibold text-[var(--ts-ink-primary)]'
                  : 'text-[var(--ts-ink-secondary)] hover:bg-[var(--ts-bg-hover)]',
              )}
            >
              <span>All 15 Packages</span>
              <span className="font-mono tabular-nums">{DOCS_COVERAGE.totalApiSymbols}</span>
            </button>

            {API_REFERENCE_PACKAGES.map((pkg) => {
              const active = selectedPkg === pkg.name;
              return (
                <button
                  key={pkg.name}
                  type="button"
                  onClick={() => setSelectedPkg(pkg.name)}
                  className={cx(
                    'flex w-full items-center justify-between gap-2 rounded-[var(--ts-radius-sm)] px-3 py-1.5 text-left text-xs transition-colors',
                    active
                      ? 'bg-[var(--ts-accent-soft)] font-semibold text-[var(--ts-ink-primary)]'
                      : 'text-[var(--ts-ink-secondary)] hover:bg-[var(--ts-bg-hover)]',
                  )}
                >
                  <span className="truncate font-mono">{pkg.name}</span>
                  <span className="shrink-0 font-mono text-[11px] text-[var(--ts-ink-muted)] tabular-nums">
                    {pkg.symbolCount}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Symbols Directory */}
        <main className="min-w-0 space-y-6">
          {activePkgMeta && (
            <section className="rounded-[var(--ts-radius-lg)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] p-5">
              <div className="mb-1 flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--ts-ink-muted)]">
                <span>{activePkgMeta.name}</span>
                <span>·</span>
                <span>v{activePkgMeta.version}</span>
                <span>·</span>
                <span className="tabular-nums">{activePkgMeta.exportSubpaths.length} subpaths</span>
              </div>
              <Text size="sm" tone="secondary" className="mb-3">
                {activePkgMeta.description}
              </Text>
              <div className="font-mono text-xs text-[var(--ts-ink-muted)]">
                Subpaths: {activePkgMeta.exportSubpaths.join(' · ')}
              </div>
            </section>
          )}

          {/* Filter Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SearchInput
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClear={() => setQuery('')}
              placeholder="Search exported symbol, signature, or package..."
              className="w-full sm:max-w-sm"
              aria-label="Search API symbols"
            />
            <div className="flex flex-wrap items-center gap-1">
              {(
                ['all', 'component', 'hook', 'function', 'interface', 'type', 'const'] as const
              ).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setKindFilter(kind)}
                  className={cx(
                    'rounded-[var(--ts-radius-sm)] px-2.5 py-1 text-xs capitalize transition-colors',
                    kindFilter === kind
                      ? 'bg-[var(--ts-accent-soft)] font-medium text-[var(--ts-ink-primary)]'
                      : 'text-[var(--ts-ink-muted)] hover:bg-[var(--ts-bg-hover)] hover:text-[var(--ts-ink-primary)]',
                  )}
                >
                  {kind}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs text-[var(--ts-ink-muted)] tabular-nums">
            Showing {Math.min(filteredSymbols.length, 150)} of {filteredSymbols.length} matched
            symbols
          </div>

          {filteredSymbols.length === 0 ? (
            <div className="rounded-[var(--ts-radius-lg)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] p-8 text-center text-sm text-[var(--ts-ink-muted)]">
              No exported API symbols matched your query.
            </div>
          ) : (
            <Stack gap="sm">
              {filteredSymbols.slice(0, 150).map((sym) => (
                <div
                  key={`${sym.packageName}:${sym.name}`}
                  className="rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] p-4"
                >
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-[var(--ts-ink-primary)]">
                        {sym.name}
                      </span>
                      <span className="font-mono text-xs text-[var(--ts-ink-muted)]">
                        {sym.kind} · {sym.packageName}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-[var(--ts-ink-muted)]">
                      {sym.subpaths[0]}
                    </div>
                  </div>
                  <pre className="overflow-x-auto rounded-[var(--ts-radius-sm)] bg-[var(--ts-bg-canvas)] px-3 py-2 font-mono text-xs text-[var(--ts-accent-ink)]">
                    <code>{sym.signature}</code>
                  </pre>
                  {sym.description && (
                    <Text size="xs" tone="secondary" className="mt-2">
                      {sym.description}
                    </Text>
                  )}
                  {sym.props.length > 0 && (
                    <details className="mt-2.5">
                      <summary className="cursor-pointer text-xs font-medium text-[var(--ts-ink-secondary)] hover:text-[var(--ts-ink-primary)] tabular-nums">
                        {sym.props.length} extracted properties
                      </summary>
                      <div className="mt-2 overflow-x-auto rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-subtle)]">
                        <table className="w-full border-collapse text-left text-xs">
                          <tbody className="divide-y divide-[var(--ts-border-subtle)]">
                            {sym.props.map((p) => (
                              <tr key={p.name}>
                                <td className="px-3 py-1.5 font-mono font-medium">{p.name}</td>
                                <td className="px-3 py-1.5 font-mono text-[var(--ts-accent-ink)]">
                                  {p.type}
                                </td>
                                <td className="px-3 py-1.5 font-mono text-[var(--ts-ink-muted)]">
                                  {p.defaultValue ?? '—'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </details>
                  )}
                </div>
              ))}
            </Stack>
          )}
        </main>
      </div>
    </div>
  );
}
