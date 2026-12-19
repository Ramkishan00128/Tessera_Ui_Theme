import { useEffect, useRef, useState, type RefObject } from 'react';
import { CheckIcon, CopyIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import type { PackageManagerId } from './data.ts';

function useIsHorizontallyScrollable(ref: RefObject<HTMLElement | null>, contentKey: string) {
  const [isScrollable, setIsScrollable] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const check = () => {
      setIsScrollable(el.scrollWidth > el.clientWidth + 1);
    };
    check();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(check);
      ro.observe(el);
      window.addEventListener('resize', check);
      return () => {
        ro.disconnect();
        window.removeEventListener('resize', check);
      };
    }

    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [ref, contentKey]);

  return isScrollable;
}

export interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  showLineNumbers?: boolean;
  className?: string;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document !== 'undefined') {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', 'true');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    try {
      document.execCommand('copy');
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(el);
    }
  }
  return false;
}

export function CodeBlock({
  code,
  language = 'tsx',
  filename,
  showLineNumbers = false,
  className,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const isScrollable = useIsHorizontallyScrollable(scrollRef, code);

  const handleCopy = async () => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const lines = code.split('\n');

  return (
    <div
      className={cx(
        'overflow-hidden rounded-[var(--ts-radius-lg)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)]',
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-[var(--ts-border-subtle)] bg-[var(--ts-bg-elevated)] px-3.5 py-2">
        <div className="flex items-center gap-2 font-mono text-xs text-[var(--ts-ink-muted)]">
          <span>{filename ?? language}</span>
          {filename && <span aria-hidden="true">·</span>}
          {filename && <span>{language}</span>}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-[var(--ts-radius-sm)] px-2 py-1 text-xs font-medium text-[var(--ts-ink-secondary)] transition-colors hover:bg-[var(--ts-bg-hover)] hover:text-[var(--ts-ink-primary)]"
          aria-label={`Copy ${filename ?? language} code`}
        >
          {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div
        ref={scrollRef}
        tabIndex={isScrollable ? 0 : undefined}
        role={isScrollable ? 'region' : undefined}
        aria-label={isScrollable ? `${filename ?? language} code snippet` : undefined}
        className="overflow-x-auto p-3.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ts-accent-solid)]"
      >
        <pre className="m-0 font-mono text-[13px] leading-relaxed text-[var(--ts-ink-primary)]">
          {showLineNumbers ? (
            <code>
              {lines.map((line, idx) => (
                <span key={idx} className="flex gap-4">
                  <span
                    className="select-none text-right text-[var(--ts-ink-muted)] tabular-nums"
                    style={{ minWidth: '1.75rem' }}
                    aria-hidden="true"
                  >
                    {idx + 1}
                  </span>
                  <span className="whitespace-pre">{line}</span>
                </span>
              ))}
            </code>
          ) : (
            <code className="whitespace-pre">{code}</code>
          )}
        </pre>
      </div>
    </div>
  );
}

export interface CliCommandTabsProps {
  commands: Record<PackageManagerId, string>;
  label?: string;
}

const PM_LIST: PackageManagerId[] = ['npm', 'pnpm', 'yarn', 'bun'];

export function CliCommandTabs({ commands, label = 'Install command' }: CliCommandTabsProps) {
  const [pm, setPm] = useState<PackageManagerId>('npm');
  const [copied, setCopied] = useState(false);

  const activeCmd = commands[pm];
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const isScrollable = useIsHorizontallyScrollable(scrollRef, activeCmd);

  const handleCopy = async () => {
    const ok = await copyToClipboard(activeCmd);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="overflow-hidden rounded-[var(--ts-radius-lg)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)]">
      <div className="flex items-center justify-between border-b border-[var(--ts-border-subtle)] bg-[var(--ts-bg-elevated)]/85 px-3">
        <div role="tablist" aria-label={label} className="flex items-center gap-0.5">
          {PM_LIST.map((item) => {
            const active = pm === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPm(item)}
                className={cx(
                  'relative px-2.5 py-2 font-mono text-xs transition-colors',
                  active
                    ? 'font-medium text-[var(--ts-ink-primary)] after:absolute after:inset-x-1.5 after:bottom-0 after:h-[2px] after:rounded-full after:bg-[var(--ts-accent-solid)]'
                    : 'text-[var(--ts-ink-muted)] hover:text-[var(--ts-ink-primary)]',
                )}
              >
                {item}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-[var(--ts-radius-sm)] px-2 py-1 text-xs font-medium text-[var(--ts-ink-secondary)] transition-colors hover:bg-[var(--ts-bg-muted)] hover:text-[var(--ts-ink-primary)]"
          aria-label={`Copy ${pm} command`}
        >
          {copied ? (
            <CheckIcon size={13} aria-hidden="true" />
          ) : (
            <CopyIcon size={13} aria-hidden="true" />
          )}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div
        ref={scrollRef}
        tabIndex={isScrollable ? 0 : undefined}
        role={isScrollable ? 'region' : undefined}
        aria-label={isScrollable ? `${pm} command` : undefined}
        className="overflow-x-auto bg-[var(--ts-bg-canvas)]/55 px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ts-accent-solid)]"
      >
        <code className="whitespace-nowrap font-mono text-[13px] text-[var(--ts-ink-primary)]">
          <span className="mr-2 select-none text-[var(--ts-accent-ink)]" aria-hidden="true">
            $
          </span>
          {activeCmd}
        </code>
      </div>
    </div>
  );
}
