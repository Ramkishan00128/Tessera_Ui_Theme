import { useMemo, useState } from 'react';
import { Button, SearchInput, Text } from '@tessera-ui/components';
import { CheckIcon, CopyIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import { copyToClipboard } from './CodeBlock.tsx';
import { CATEGORY_LABELS, CATEGORY_ORDER, DOCS_COVERAGE } from './coverage.ts';
import { REGISTRY_DOCS } from './registryData.ts';
import type { DocsSection } from './types.ts';

export interface RegistryExplorerViewProps {
  onNavigate: (section: DocsSection, targetId?: string) => void;
}

export function RegistryExplorerView({ onNavigate }: RegistryExplorerViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [itemType, setItemType] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const typesList = useMemo(
    () => Array.from(new Set(REGISTRY_DOCS.map((item) => item.type))).sort(),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REGISTRY_DOCS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (itemType !== 'all' && item.type !== itemType) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q)) ||
        item.exports.some((e) => e.toLowerCase().includes(q))
      );
    });
  }, [query, category, itemType]);

  const handleCopyCli = async (id: string, cmd: string) => {
    if (await copyToClipboard(cmd)) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    }
  };

  return (
    <div className="mx-auto max-w-[92rem] px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-8 border-b border-[var(--ts-border-subtle)] pb-7">
        <div className="mb-2 font-mono text-xs text-[var(--ts-accent-ink)] tabular-nums">
          Registry Schema v2.0.0 · {DOCS_COVERAGE.totalRegistryItems} Total Entries ·{' '}
          {CATEGORY_ORDER.length} Categories
        </div>
        <h1 className="ts-docs-page-title mb-2.5">Component &amp; Theme Registry Explorer</h1>
        <Text size="md" tone="secondary" className="max-w-3xl leading-relaxed">
          Browse every entry shipped in{' '}
          <code className="font-mono text-sm">registry/index.json</code>. Inspect dependency graphs,
          npm peer requirements, compatibility metadata, and copy-ready CLI commands.
        </Text>
      </header>

      {/* Filter Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <SearchInput
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onClear={() => setQuery('')}
          placeholder="Search by id, tag, export, or description..."
          className="w-full sm:max-w-sm"
          aria-label="Search registry items"
        />

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter registry by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-default)] bg-[var(--ts-bg-surface)] px-3 py-1.5 text-xs text-[var(--ts-ink-primary)]"
          >
            <option value="all">All Categories ({DOCS_COVERAGE.totalRegistryItems})</option>
            {CATEGORY_ORDER.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat] ?? cat} ({DOCS_COVERAGE.byCategory[cat] ?? 0})
              </option>
            ))}
          </select>

          <select
            aria-label="Filter registry by type"
            value={itemType}
            onChange={(e) => setItemType(e.target.value)}
            className="rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-default)] bg-[var(--ts-bg-surface)] px-3 py-1.5 text-xs text-[var(--ts-ink-primary)]"
          >
            <option value="all">All Types</option>
            {typesList.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-4 text-xs text-[var(--ts-ink-muted)] tabular-nums">
        Showing {filtered.length} of {DOCS_COVERAGE.totalRegistryItems} registry entries
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[var(--ts-radius-lg)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] p-10 text-center text-sm text-[var(--ts-ink-muted)]">
          No registry items match your current filter criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => {
            const cliCmd = item.installCommands.cli.npm;
            return (
              <article key={item.id} className="ts-docs-tile flex flex-col justify-between p-5">
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2 font-mono text-[11px] text-[var(--ts-ink-muted)]">
                    <span>
                      {CATEGORY_LABELS[item.category] ?? item.category} · {item.type}
                    </span>
                    <span className="tabular-nums">
                      v{item.version} · {item.channel}
                    </span>
                  </div>

                  <h2 className="text-base font-semibold text-[var(--ts-ink-primary)]">
                    {item.name}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ts-ink-secondary)]">
                    {item.description}
                  </p>

                  <dl className="mt-4 space-y-1 border-t border-[var(--ts-border-subtle)] pt-3 text-[11px]">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--ts-ink-muted)]">Package</dt>
                      <dd className="truncate font-mono text-[var(--ts-ink-primary)]">
                        {item.packageName}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--ts-ink-muted)]">Deps</dt>
                      <dd className="truncate font-mono text-[var(--ts-ink-secondary)]">
                        {item.dependencies.length > 0 ? item.dependencies.join(', ') : 'none'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--ts-ink-muted)]">Motion</dt>
                      <dd className="font-mono text-[var(--ts-ink-secondary)]">
                        {item.motionTier}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-4 space-y-2 border-t border-[var(--ts-border-subtle)] pt-3">
                  <div className="flex items-center justify-between gap-2 rounded-[var(--ts-radius-sm)] bg-[var(--ts-bg-canvas)] px-2.5 py-1.5 font-mono text-[11px]">
                    <span className="truncate text-[var(--ts-ink-primary)]">{cliCmd}</span>
                    <button
                      type="button"
                      onClick={() => handleCopyCli(item.id, cliCmd)}
                      aria-label={`Copy CLI command for ${item.name}`}
                      className="shrink-0 text-[var(--ts-ink-muted)] hover:text-[var(--ts-ink-primary)]"
                    >
                      {copiedId === item.id ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onNavigate('components', item.id)}
                      className="flex-1"
                    >
                      Docs &amp; API
                    </Button>
                    {item.documentation.checks.hasInteractivePreview && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onNavigate('playground', item.id)}
                        className={cx('shrink-0')}
                      >
                        Playground
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
