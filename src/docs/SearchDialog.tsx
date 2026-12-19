import { useEffect, useMemo, useRef, useState } from 'react';
import { CloseIcon, SearchIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import { API_REFERENCE_PACKAGES } from './apiReferenceData.ts';
import { CATEGORY_LABELS } from './coverage.ts';
import { REGISTRY_DOCS } from './registryData.ts';
import { GUIDE_TOPICS } from './guidesData.ts';
import type { DocsSection } from './types.ts';

export interface SearchResultEntry {
  id: string;
  group: 'Components & Registry' | 'Props' | 'Package APIs' | 'Getting Started';
  title: string;
  subtitle: string;
  section: DocsSection;
  targetId?: string;
}

export interface SearchDialogProps {
  open: boolean;
  onClose: () => void;
  onSelectResult: (section: DocsSection, targetId?: string) => void;
}

export function SearchDialog({ open, onClose, onSelectResult }: SearchDialogProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const results = useMemo<SearchResultEntry[]>(() => {
    const q = query.trim().toLowerCase();
    const out: SearchResultEntry[] = [];

    // Guides
    for (const guide of GUIDE_TOPICS) {
      if (
        !q ||
        guide.title.toLowerCase().includes(q) ||
        guide.summary.toLowerCase().includes(q) ||
        guide.group.toLowerCase().includes(q)
      ) {
        out.push({
          id: `guide:${guide.id}`,
          group: 'Getting Started',
          title: guide.title,
          subtitle: guide.group,
          section: 'guides',
          targetId: guide.id,
        });
      }
      if (out.length >= 30) break;
    }

    // Registry components
    for (const item of REGISTRY_DOCS) {
      if (
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.exports.some((e) => e.toLowerCase().includes(q))
      ) {
        out.push({
          id: `reg:${item.id}`,
          group: 'Components & Registry',
          title: item.name,
          subtitle: `${CATEGORY_LABELS[item.category] ?? item.category} · ${item.packageName}`,
          section: 'components',
          targetId: item.id,
        });
      }
      if (q && out.length < 40) {
        for (const prop of item.props) {
          if (prop.name.toLowerCase().includes(q)) {
            out.push({
              id: `prop:${item.id}:${prop.name}`,
              group: 'Props',
              title: `${item.name}.${prop.name}`,
              subtitle: prop.type,
              section: 'components',
              targetId: item.id,
            });
            break;
          }
        }
      }
      if (out.length >= 42) break;
    }

    // Package API Symbols
    if (q) {
      for (const pkg of API_REFERENCE_PACKAGES) {
        for (const sym of pkg.symbols) {
          if (sym.name.toLowerCase().includes(q)) {
            out.push({
              id: `api:${pkg.name}:${sym.name}`,
              group: 'Package APIs',
              title: sym.name,
              subtitle: `${sym.kind} in ${pkg.name}`,
              section: 'api',
            });
          }
          if (out.length >= 52) break;
        }
        if (out.length >= 52) break;
      }
    }

    return out.slice(0, 24);
  }, [query]);

  if (!open) return null;

  const clampedActiveIndex = results.length > 0 ? Math.min(activeIndex, results.length - 1) : 0;

  const commit = (entry: SearchResultEntry | undefined) => {
    if (!entry) return;
    setActiveIndex(0);
    onSelectResult(entry.section, entry.targetId);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Tessera UI documentation"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-16 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setActiveIndex((prev) =>
            results.length > 0 ? (prev - 1 + results.length) % results.length : 0,
          );
        } else if (e.key === 'Enter' && results[clampedActiveIndex]) {
          e.preventDefault();
          commit(results[clampedActiveIndex]);
        }
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-[var(--ts-radius-lg)] border border-[var(--ts-border-default)] bg-[var(--ts-bg-surface)] shadow-xl">
        <div className="flex items-center gap-2 border-b border-[var(--ts-border-subtle)] px-4 py-3">
          <SearchIcon size={16} className="shrink-0 text-[var(--ts-ink-muted)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search components, props, API symbols, or guides..."
            aria-label="Search query"
            className="w-full bg-transparent text-sm text-[var(--ts-ink-primary)] placeholder:text-[var(--ts-ink-muted)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="rounded-[var(--ts-radius-xs)] px-2 py-0.5 text-xs text-[var(--ts-ink-muted)] hover:text-[var(--ts-ink-primary)]"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search dialog"
            className="rounded-[var(--ts-radius-xs)] p-1 text-[var(--ts-ink-muted)] hover:text-[var(--ts-ink-primary)]"
          >
            <CloseIcon size={15} />
          </button>
        </div>

        <div
          className="max-h-[24rem] overflow-y-auto p-2"
          role="listbox"
          aria-label="Search results"
        >
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-[var(--ts-ink-muted)]">
              No documentation matches found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((item, idx) => {
              const active = idx === clampedActiveIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => commit(item)}
                  className={cx(
                    'flex w-full items-center justify-between gap-4 rounded-[var(--ts-radius-md)] px-3 py-2 text-left transition-colors',
                    active ? 'bg-[var(--ts-accent-soft)]' : 'hover:bg-[var(--ts-bg-hover)]',
                  )}
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-[var(--ts-ink-primary)]">
                      {item.title}
                    </div>
                    <div className="truncate text-xs text-[var(--ts-ink-muted)]">
                      {item.subtitle}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-[var(--ts-ink-muted)]">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--ts-border-subtle)] bg-[var(--ts-bg-elevated)] px-4 py-2 text-[11px] text-[var(--ts-ink-muted)]">
          <span>↑↓ Navigate · Enter Open · Esc Close</span>
          <span className="font-mono tabular-nums">{results.length} results</span>
        </div>
      </div>
    </div>
  );
}
