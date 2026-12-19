'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type UIEvent,
} from 'react';
import { cx } from '@tessera-ui/utils';
import { EmptyState, ErrorState, LoadingState } from '../feedback/StateViews.tsx';
import { Spinner } from '../feedback/Spinner.tsx';

export interface VirtualizedListProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  items: readonly T[];
  renderItem: (item: T, index: number, meta: { active: boolean }) => ReactNode;
  getItemKey?: (item: T, index: number) => string | number;
  estimateSize?: number;
  height?: number | string;
  overscan?: number;
  gap?: number;
  loading?: boolean;
  error?: string | ReactNode;
  onRetry?: () => void;
  emptyState?: ReactNode;
  onEndReached?: () => void;
  endReachedThreshold?: number;
  keyboardNavigation?: boolean;
  onActiveIndexChange?: (index: number) => void;
  onItemSelect?: (item: T, index: number) => void;
  role?: 'list' | 'listbox';
  ref?: Ref<HTMLDivElement>;
}

export function VirtualizedList<T>({
  items,
  renderItem,
  getItemKey,
  estimateSize = 52,
  height = 360,
  overscan = 5,
  gap = 0,
  loading = false,
  error,
  onRetry,
  emptyState,
  onEndReached,
  endReachedThreshold = 120,
  keyboardNavigation = true,
  onActiveIndexChange,
  onItemSelect,
  role = 'list',
  className,
  style,
  onScroll,
  onKeyDown,
  ref,
  ...rest
}: VirtualizedListProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState<number>(() =>
    typeof height === 'number' ? height : 360,
  );
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const endTriggeredForLengthRef = useRef<number>(-1);

  const rowStride = Math.max(16, estimateSize + gap);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const measure = () => {
      if (el.clientHeight > 0) {
        setViewportHeight(el.clientHeight);
      }
    };
    measure();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [height]);

  const totalHeight = items.length > 0 ? items.length * rowStride - gap : 0;

  const { startIndex, endIndex, visibleItems } = useMemo(() => {
    if (items.length === 0) {
      return { startIndex: 0, endIndex: -1, visibleItems: [] as Array<{ item: T; index: number }> };
    }
    const rawStart = Math.floor(scrollTop / rowStride);
    const visibleCount = Math.ceil(viewportHeight / rowStride);
    const start = Math.max(0, rawStart - overscan);
    const end = Math.min(items.length - 1, rawStart + visibleCount + overscan);
    const slice: Array<{ item: T; index: number }> = [];
    for (let i = start; i <= end; i += 1) {
      const item = items[i];
      if (item !== undefined) {
        slice.push({ item, index: i });
      }
    }
    return { startIndex: start, endIndex: end, visibleItems: slice };
  }, [items, overscan, rowStride, scrollTop, viewportHeight]);

  const handleScroll = useCallback(
    (event: UIEvent<HTMLDivElement>) => {
      onScroll?.(event);
      const target = event.currentTarget;
      const nextScrollTop = target.scrollTop;
      setScrollTop(nextScrollTop);

      if (onEndReached && items.length > 0) {
        const remaining = target.scrollHeight - (nextScrollTop + target.clientHeight);
        if (remaining <= endReachedThreshold && endTriggeredForLengthRef.current !== items.length) {
          endTriggeredForLengthRef.current = items.length;
          onEndReached();
        }
      }
    },
    [endReachedThreshold, items.length, onEndReached, onScroll],
  );

  const scrollToIndex = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(items.length - 1, index));
      setActiveIndex(clamped);
      onActiveIndexChange?.(clamped);

      const el = containerRef.current;
      if (!el) return;
      const top = clamped * rowStride;
      const bottom = top + estimateSize;
      if (top < el.scrollTop) {
        el.scrollTop = top;
        setScrollTop(top);
      } else if (bottom > el.scrollTop + viewportHeight) {
        const nextTop = Math.max(0, bottom - viewportHeight);
        el.scrollTop = nextTop;
        setScrollTop(nextTop);
      }
    },
    [estimateSize, items.length, onActiveIndexChange, rowStride, viewportHeight],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (!keyboardNavigation || items.length === 0) return;

      const pageStep = Math.max(1, Math.floor(viewportHeight / rowStride));
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        scrollToIndex(activeIndex + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        scrollToIndex(activeIndex - 1);
      } else if (event.key === 'PageDown') {
        event.preventDefault();
        scrollToIndex(activeIndex + pageStep);
      } else if (event.key === 'PageUp') {
        event.preventDefault();
        scrollToIndex(activeIndex - pageStep);
      } else if (event.key === 'Home') {
        event.preventDefault();
        scrollToIndex(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        scrollToIndex(items.length - 1);
      } else if (event.key === 'Enter' && onItemSelect) {
        const current = items[activeIndex];
        if (current !== undefined) {
          event.preventDefault();
          onItemSelect(current, activeIndex);
        }
      }
    },
    [
      activeIndex,
      items,
      keyboardNavigation,
      onItemSelect,
      onKeyDown,
      rowStride,
      scrollToIndex,
      viewportHeight,
    ],
  );

  if (error) {
    return (
      <ErrorState
        title="Unable to render list"
        description={
          typeof error === 'string' ? error : 'The virtualized dataset encountered an error.'
        }
        onRetry={onRetry}
      />
    );
  }

  if (loading && items.length === 0) {
    return <LoadingState mode="skeleton" title="Loading entries..." />;
  }

  if (!loading && items.length === 0) {
    return (
      emptyState ?? (
        <EmptyState
          title="No items to display"
          description="Adjust your filters or add records to populate this list."
        />
      )
    );
  }

  const containerStyle: CSSProperties = {
    height: typeof height === 'number' ? `${height}px` : height,
    ...style,
  };

  return (
    <div
      ref={(node) => {
        containerRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref && typeof ref === 'object') {
          (ref as { current: HTMLDivElement | null }).current = node;
        }
      }}
      role={role}
      tabIndex={keyboardNavigation ? 0 : undefined}
      data-virtual-start={startIndex}
      data-virtual-end={endIndex}
      data-total-count={items.length}
      className={cx('ts-virtual-list', className)}
      style={containerStyle}
      onScroll={handleScroll}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      <div className="ts-virtual-list-spacer" style={{ height: `${totalHeight}px` }}>
        {visibleItems.map(({ item, index }) => {
          const isActive = keyboardNavigation && index === activeIndex;
          const key = getItemKey ? getItemKey(item, index) : index;
          return (
            <div
              key={key}
              role={role === 'listbox' ? 'option' : 'listitem'}
              aria-selected={role === 'listbox' ? isActive : undefined}
              data-index={index}
              data-active={isActive ? 'true' : undefined}
              className={cx('ts-virtual-list-row', isActive && 'ts-virtual-list-row--active')}
              style={{
                height: `${estimateSize}px`,
                transform: `translate3d(0, ${index * rowStride}px, 0)`,
              }}
              onClick={() => {
                setActiveIndex(index);
                onActiveIndexChange?.(index);
                onItemSelect?.(item, index);
              }}
            >
              {renderItem(item, index, { active: isActive })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface InfiniteScrollProps extends HTMLAttributes<HTMLDivElement> {
  hasMore: boolean;
  loading?: boolean;
  error?: string | null;
  onLoadMore: () => void;
  onRetry?: () => void;
  threshold?: number;
  useObserver?: boolean;
  loadMoreLabel?: string;
  loader?: ReactNode;
  endMessage?: ReactNode;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

export function InfiniteScroll({
  hasMore,
  loading = false,
  error = null,
  onLoadMore,
  onRetry,
  threshold = 120,
  useObserver = true,
  loadMoreLabel = 'Load more items',
  loader,
  endMessage,
  className,
  children,
  ref,
  ...rest
}: InfiniteScrollProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(loading);
  const hasMoreRef = useRef(hasMore);

  useEffect(() => {
    loadingRef.current = loading;
    hasMoreRef.current = hasMore;
  }, [hasMore, loading]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (
      !useObserver ||
      !sentinel ||
      !hasMore ||
      error ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first?.isIntersecting && hasMoreRef.current && !loadingRef.current) {
          onLoadMore();
        }
      },
      { rootMargin: `0px 0px ${threshold}px 0px` },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [error, hasMore, onLoadMore, threshold, useObserver]);

  return (
    <div ref={ref} className={cx('ts-infinite-scroll', className)} {...rest}>
      {children}

      <div ref={sentinelRef} className="ts-infinite-sentinel" aria-hidden="true" />

      <div className="ts-infinite-footer" aria-live="polite">
        {loading && (
          <div className="ts-infinite-loading">
            {loader ?? (
              <>
                <Spinner size="sm" />
                <span>Loading more records...</span>
              </>
            )}
          </div>
        )}

        {error && !loading && (
          <div className="ts-infinite-error" role="alert">
            <span>{error}</span>
            <button
              type="button"
              className="ts-button ts-button--outline ts-button--sm"
              onClick={onRetry ?? onLoadMore}
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && hasMore && (
          <button
            type="button"
            className="ts-button ts-button--outline ts-button--sm"
            onClick={onLoadMore}
          >
            {loadMoreLabel}
          </button>
        )}

        {!loading && !error && !hasMore && endMessage && (
          <div className="ts-infinite-end">{endMessage}</div>
        )}
      </div>
    </div>
  );
}
