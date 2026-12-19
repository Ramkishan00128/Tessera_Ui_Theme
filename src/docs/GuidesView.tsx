import { useMemo } from 'react';
import { Button, Heading, Text } from '@tessera-ui/components';
import { ArrowRightIcon, ChevronRightIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import { CodeBlock } from './CodeBlock.tsx';
import { GUIDE_TOPICS } from './guidesData.ts';
import type { GuideTopic } from './types.ts';

export interface GuidesViewProps {
  activeGuideId: string;
  onSelectGuide: (guideId: string) => void;
  onOpenSection?: (section: 'components' | 'playground' | 'api') => void;
}

const GUIDE_GROUPS: GuideTopic['group'][] = [
  'Setup & Tooling',
  'Frameworks',
  'Styling & Motion',
  'Workflows & Upgrades',
];

export function GuidesView({ activeGuideId, onSelectGuide, onOpenSection }: GuidesViewProps) {
  const activeIndex = useMemo(() => {
    const idx = GUIDE_TOPICS.findIndex((g) => g.id === activeGuideId);
    return idx >= 0 ? idx : 0;
  }, [activeGuideId]);

  const activeGuide = GUIDE_TOPICS[activeIndex] ?? GUIDE_TOPICS[0]!;
  const prevGuide = activeIndex > 0 ? GUIDE_TOPICS[activeIndex - 1] : null;
  const nextGuide = activeIndex < GUIDE_TOPICS.length - 1 ? GUIDE_TOPICS[activeIndex + 1] : null;

  return (
    <div className="mx-auto grid max-w-[92rem] grid-cols-1 gap-10 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside aria-label="Getting Started Navigation" className="lg:sticky lg:top-24 lg:self-start">
        <div className="mb-4 lg:hidden">
          <label
            htmlFor="guide-mobile-select"
            className="mb-1.5 block text-xs font-medium text-[var(--ts-ink-muted)]"
          >
            Select Guide Topic
          </label>
          <select
            id="guide-mobile-select"
            value={activeGuide.id}
            onChange={(e) => onSelectGuide(e.target.value)}
            className="w-full rounded-[var(--ts-radius-md)] border border-[var(--ts-border-default)] bg-[var(--ts-bg-surface)] px-3 py-2 text-sm text-[var(--ts-ink-primary)]"
          >
            {GUIDE_TOPICS.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.group} — {topic.title}
              </option>
            ))}
          </select>
        </div>

        <nav className="hidden space-y-6 lg:block">
          {GUIDE_GROUPS.map((groupName) => {
            const items = GUIDE_TOPICS.filter((t) => t.group === groupName);
            return (
              <div key={groupName}>
                <h2 className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--ts-ink-muted)]">
                  {groupName}
                </h2>
                <ul className="space-y-0.5">
                  {items.map((item) => {
                    const selected = item.id === activeGuide.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => onSelectGuide(item.id)}
                          aria-current={selected ? 'page' : undefined}
                          className={cx(
                            'w-full rounded-[var(--ts-radius-sm)] px-3 py-1.5 text-left text-sm transition-colors',
                            selected
                              ? 'bg-[var(--ts-accent-soft)] font-medium text-[var(--ts-ink-primary)]'
                              : 'text-[var(--ts-ink-secondary)] hover:bg-[var(--ts-bg-muted)] hover:text-[var(--ts-ink-primary)]',
                          )}
                        >
                          {item.title}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
      </aside>

      <article className="min-w-0 max-w-4xl">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-1.5 text-xs text-[var(--ts-ink-muted)]"
        >
          <span>Guides</span>
          <ChevronRightIcon size={12} aria-hidden="true" />
          <span>{activeGuide.group}</span>
          <ChevronRightIcon size={12} aria-hidden="true" />
          <span className="font-medium text-[var(--ts-ink-primary)]">{activeGuide.title}</span>
        </nav>

        <header className="mb-10 border-b border-[var(--ts-border-subtle)] pb-7">
          <div className="mb-2 font-mono text-xs text-[var(--ts-accent-ink)] tabular-nums">
            docs/guides/{activeGuide.id} · {activeIndex + 1} of {GUIDE_TOPICS.length}
          </div>
          <h1 className="ts-docs-page-title mb-3">{activeGuide.title}</h1>
          <Text size="md" tone="secondary" className="max-w-2xl leading-relaxed">
            {activeGuide.summary}
          </Text>
        </header>

        <div className="divide-y divide-[var(--ts-border-subtle)]">
          {activeGuide.sections.map((section, idx) => (
            <section key={section.heading} className={cx('min-w-0', idx === 0 ? 'pb-9' : 'py-9')}>
              <Heading level={2} size="lg" className="mb-2.5 tracking-tight">
                {section.heading}
              </Heading>
              <Text size="sm" tone="secondary" className="mb-4 max-w-3xl leading-relaxed">
                {section.body}
              </Text>
              {section.bullets && (
                <ul className="mb-5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--ts-ink-secondary)]">
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              {section.code && (
                <CodeBlock
                  code={section.code.content}
                  language={section.code.language}
                  filename={section.code.filename}
                />
              )}
            </section>
          ))}
        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--ts-border-subtle)] pt-6">
          <div>
            {prevGuide ? (
              <Button variant="outline" size="sm" onClick={() => onSelectGuide(prevGuide.id)}>
                Previous: {prevGuide.title}
              </Button>
            ) : (
              <span />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {onOpenSection && (
              <Button variant="ghost" size="sm" onClick={() => onOpenSection('components')}>
                Browse Component Docs
              </Button>
            )}
            {nextGuide && (
              <Button variant="solid" size="sm" onClick={() => onSelectGuide(nextGuide.id)}>
                <span>Next: {nextGuide.title}</span>
                <ArrowRightIcon size={14} />
              </Button>
            )}
          </div>
        </footer>
      </article>
    </div>
  );
}
