'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';

export interface SplitViewProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  primary: ReactNode;
  secondary: ReactNode;
  ratio?: number;
  defaultRatio?: number;
  onRatioChange?: (ratio: number) => void;
  minRatio?: number;
  maxRatio?: number;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  primaryTitle?: string;
  secondaryTitle?: string;
  ref?: Ref<HTMLDivElement>;
}

export function SplitView({
  primary,
  secondary,
  ratio: controlledRatio,
  defaultRatio = 36,
  onRatioChange,
  minRatio = 20,
  maxRatio = 65,
  collapsible = true,
  defaultCollapsed = false,
  primaryTitle = 'Index',
  secondaryTitle = 'Inspector',
  className,
  ref,
  ...rest
}: SplitViewProps) {
  const [uncontrolledRatio, setUncontrolledRatio] = useState(defaultRatio);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [mobilePane, setMobilePane] = useState<'primary' | 'secondary'>('primary');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  const ratio = controlledRatio ?? uncontrolledRatio;

  const updateRatio = useCallback(
    (next: number) => {
      const clamped = Math.max(minRatio, Math.min(maxRatio, Math.round(next)));
      if (controlledRatio === undefined) setUncontrolledRatio(clamped);
      onRatioChange?.(clamped);
    },
    [controlledRatio, maxRatio, minRatio, onRatioChange],
  );

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const container = containerRef.current;
    if (!container) return;

    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0) return;
      const next = ((e.clientX - rect.left) / rect.width) * 100;
      updateRatio(next);
    };
    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', cleanup);
      cleanupRef.current = null;
    };
    cleanupRef.current?.();
    cleanupRef.current = cleanup;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', cleanup);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      updateRatio(ratio - 4);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      updateRatio(ratio + 4);
    } else if (event.key === 'Home') {
      event.preventDefault();
      updateRatio(minRatio);
    } else if (event.key === 'End') {
      event.preventDefault();
      updateRatio(maxRatio);
    }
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
      data-collapsed={collapsed ? 'true' : undefined}
      data-mobile-pane={mobilePane}
      className={cx('ts-split-view', collapsed && 'ts-split-view--collapsed', className)}
      {...rest}
    >
      <div className="ts-split-view-mobile-bar">
        <button
          type="button"
          aria-pressed={mobilePane === 'primary'}
          className={cx(
            'ts-split-view-mobile-tab',
            mobilePane === 'primary' && 'ts-split-view-mobile-tab--active',
          )}
          onClick={() => setMobilePane('primary')}
        >
          {primaryTitle}
        </button>
        <button
          type="button"
          aria-pressed={mobilePane === 'secondary'}
          className={cx(
            'ts-split-view-mobile-tab',
            mobilePane === 'secondary' && 'ts-split-view-mobile-tab--active',
          )}
          onClick={() => setMobilePane('secondary')}
        >
          {secondaryTitle}
        </button>
      </div>

      {!collapsed && (
        <section
          aria-label={primaryTitle}
          className={cx(
            'ts-split-view-primary',
            mobilePane !== 'primary' && 'ts-split-view-pane--mobile-hidden',
          )}
          style={{ flexBasis: `${ratio}%` }}
        >
          {primary}
        </section>
      )}

      <div className="ts-split-view-divider-wrap">
        {!collapsed && (
          <button
            type="button"
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize split panels"
            aria-valuenow={ratio}
            aria-valuemin={minRatio}
            aria-valuemax={maxRatio}
            className="ts-split-view-handle"
            onPointerDown={handlePointerDown}
            onKeyDown={handleKeyDown}
          />
        )}
        {collapsible && (
          <button
            type="button"
            aria-label={
              collapsed ? `Expand ${primaryTitle} panel` : `Collapse ${primaryTitle} panel`
            }
            aria-expanded={!collapsed}
            className="ts-split-view-collapse"
            onClick={() => setCollapsed((prev) => !prev)}
          >
            {collapsed ? <ChevronRightIcon size={13} /> : <ChevronLeftIcon size={13} />}
          </button>
        )}
      </div>

      <section
        aria-label={secondaryTitle}
        className={cx(
          'ts-split-view-secondary',
          mobilePane !== 'secondary' && 'ts-split-view-pane--mobile-hidden',
        )}
      >
        {secondary}
      </section>
    </div>
  );
}
