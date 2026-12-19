'use client';

import { useMemo, type HTMLAttributes, type Ref } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';

export type PaginationVariant = 'outline' | 'minimal' | 'compact';
export type PaginationSize = 'sm' | 'md' | 'lg';

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  siblingCount?: number;
  boundaryCount?: number;
  variant?: PaginationVariant;
  size?: PaginationSize;
  showFirstLast?: boolean;
  disabled?: boolean;
  ref?: Ref<HTMLElement>;
}

type PageToken = number | 'start-ellipsis' | 'end-ellipsis';

function range(start: number, end: number): number[] {
  const length = Math.max(0, end - start + 1);
  return Array.from({ length }, (_, idx) => start + idx);
}

function buildPageTokens(
  page: number,
  totalPages: number,
  siblingCount: number,
  boundaryCount: number,
): PageToken[] {
  const safeTotal = Math.max(1, totalPages);
  const startPages = range(1, Math.min(boundaryCount, safeTotal));
  const endPages = range(Math.max(safeTotal - boundaryCount + 1, boundaryCount + 1), safeTotal);

  const siblingsStart = Math.max(
    Math.min(page - siblingCount, safeTotal - boundaryCount - siblingCount * 2 - 1),
    boundaryCount + 2,
  );
  const siblingsEnd = Math.min(
    Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2),
    endPages.length > 0 ? endPages[0]! - 2 : safeTotal - 1,
  );

  const items: PageToken[] = [...startPages];

  if (siblingsStart > boundaryCount + 2) {
    items.push('start-ellipsis');
  } else if (boundaryCount + 1 < safeTotal - boundaryCount) {
    items.push(boundaryCount + 1);
  }

  items.push(...range(siblingsStart, siblingsEnd));

  if (siblingsEnd < safeTotal - boundaryCount - 1) {
    items.push('end-ellipsis');
  } else if (safeTotal - boundaryCount > boundaryCount) {
    items.push(safeTotal - boundaryCount);
  }

  items.push(...endPages);

  const seen = new Set<string>();
  return items.filter((item) => {
    const key = String(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  siblingCount = 1,
  boundaryCount = 1,
  variant = 'outline',
  size = 'md',
  showFirstLast = false,
  disabled = false,
  className,
  'aria-label': ariaLabel = 'Pagination',
  ref,
  ...rest
}: PaginationProps) {
  const safeTotal = Math.max(1, totalPages);
  const currentPage = Math.min(Math.max(1, page), safeTotal);

  const tokens = useMemo(
    () => buildPageTokens(currentPage, safeTotal, siblingCount, boundaryCount),
    [currentPage, safeTotal, siblingCount, boundaryCount],
  );

  const canPrev = !disabled && currentPage > 1;
  const canNext = !disabled && currentPage < safeTotal;

  if (variant === 'compact') {
    return (
      <nav
        ref={ref}
        aria-label={ariaLabel}
        className={cx(
          'ts-pagination',
          `ts-pagination--${variant}`,
          `ts-pagination--${size}`,
          className,
        )}
        {...rest}
      >
        <button
          type="button"
          className="ts-pagination-btn"
          aria-label="Previous page"
          disabled={!canPrev}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <ChevronLeftIcon size={14} />
        </button>
        <span className="ts-pagination-summary ts-text--numeric" aria-live="polite">
          Page {currentPage} of {safeTotal}
        </span>
        <button
          type="button"
          className="ts-pagination-btn"
          aria-label="Next page"
          disabled={!canNext}
          onClick={() => onPageChange(currentPage + 1)}
        >
          <ChevronRightIcon size={14} />
        </button>
      </nav>
    );
  }

  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      className={cx(
        'ts-pagination',
        `ts-pagination--${variant}`,
        `ts-pagination--${size}`,
        className,
      )}
      {...rest}
    >
      <ul className="ts-pagination-list">
        {showFirstLast && (
          <li>
            <button
              type="button"
              className="ts-pagination-btn"
              aria-label="First page"
              disabled={!canPrev}
              onClick={() => onPageChange(1)}
            >
              First
            </button>
          </li>
        )}
        <li>
          <button
            type="button"
            className="ts-pagination-btn"
            aria-label="Previous page"
            disabled={!canPrev}
            onClick={() => onPageChange(currentPage - 1)}
          >
            <ChevronLeftIcon size={14} />
            <span className="ts-pagination-nav-text">Prev</span>
          </button>
        </li>
        {tokens.map((token) => {
          if (typeof token !== 'number') {
            return (
              <li key={token} aria-hidden="true" className="ts-pagination-ellipsis">
                <MoreHorizontalIcon size={14} />
              </li>
            );
          }
          const active = token === currentPage;
          return (
            <li key={token}>
              <button
                type="button"
                className={cx(
                  'ts-pagination-btn ts-text--numeric',
                  active && 'ts-pagination-btn--active',
                )}
                aria-label={`Page ${token}`}
                aria-current={active ? 'page' : undefined}
                disabled={disabled}
                onClick={() => onPageChange(token)}
              >
                {token}
              </button>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            className="ts-pagination-btn"
            aria-label="Next page"
            disabled={!canNext}
            onClick={() => onPageChange(currentPage + 1)}
          >
            <span className="ts-pagination-nav-text">Next</span>
            <ChevronRightIcon size={14} />
          </button>
        </li>
        {showFirstLast && (
          <li>
            <button
              type="button"
              className="ts-pagination-btn"
              aria-label="Last page"
              disabled={!canNext}
              onClick={() => onPageChange(safeTotal)}
            >
              Last
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
}
