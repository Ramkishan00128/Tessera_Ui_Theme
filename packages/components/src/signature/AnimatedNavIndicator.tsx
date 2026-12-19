'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useMotionConfig } from '@tessera-ui/motion';
import { cx } from '@tessera-ui/utils';

export interface AnimatedNavEntry {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
}

export interface AnimatedNavProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  items: readonly AnimatedNavEntry[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  variant?: 'underline' | 'pill' | 'dock';
  ariaLabel?: string;
  ref?: Ref<HTMLElement>;
}

export function AnimatedNav({
  items,
  value: controlledValue,
  defaultValue,
  onValueChange,
  variant = 'pill',
  ariaLabel = 'Animated navigation',
  className,
  ref,
  ...rest
}: AnimatedNavProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const staticMode = reducedMotion || !enabled;

  const [uncontrolledValue, setUncontrolledValue] = useState<string>(
    defaultValue ?? items[0]?.id ?? '',
  );
  const activeId = controlledValue ?? uncontrolledValue;

  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const listRef = useRef<HTMLDivElement | null>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  const measureIndicator = useCallback(() => {
    const activeEl = itemRefs.current.get(activeId);
    const listEl = listRef.current;
    if (!activeEl || !listEl) return;
    setIndicator({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
    });
  }, [activeId]);

  useEffect(() => {
    measureIndicator();
    if (typeof ResizeObserver === 'undefined' || !listRef.current) return;
    const obs = new ResizeObserver(measureIndicator);
    obs.observe(listRef.current);
    return () => obs.disconnect();
  }, [measureIndicator, items]);

  const selectItem = (id: string) => {
    if (controlledValue === undefined) setUncontrolledValue(id);
    onValueChange?.(id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const enabledItems = items.filter((item) => !item.disabled);
    if (enabledItems.length === 0) return;
    const currentIdx = enabledItems.findIndex((i) => i.id === activeId);

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      const next = enabledItems[(currentIdx + 1) % enabledItems.length]!;
      selectItem(next.id);
      itemRefs.current.get(next.id)?.focus();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const prev = enabledItems[(currentIdx - 1 + enabledItems.length) % enabledItems.length]!;
      selectItem(prev.id);
      itemRefs.current.get(prev.id)?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      const first = enabledItems[0]!;
      selectItem(first.id);
      itemRefs.current.get(first.id)?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      const last = enabledItems[enabledItems.length - 1]!;
      selectItem(last.id);
      itemRefs.current.get(last.id)?.focus();
    }
  };

  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      data-variant={variant}
      data-motion-reduced={staticMode ? 'true' : undefined}
      className={cx('ts-animated-nav', `ts-animated-nav--${variant}`, className)}
      {...rest}
    >
      <div
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel}
        className="ts-animated-nav-track"
        onKeyDown={handleKeyDown}
      >
        {indicator.width > 0 && (
          <span
            aria-hidden="true"
            className="ts-animated-nav-indicator"
            style={{
              width: `${indicator.width}px`,
              transform: `translate3d(${indicator.left}px, 0, 0)`,
            }}
          />
        )}

        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <AnimatedNavItem
              key={item.id}
              ref={(el) => {
                if (el) itemRefs.current.set(item.id, el);
                else itemRefs.current.delete(item.id);
              }}
              active={isActive}
              disabled={item.disabled}
              icon={item.icon}
              badge={item.badge}
              onClick={() => selectItem(item.id)}
            >
              {item.label}
            </AnimatedNavItem>
          );
        })}
      </div>
    </nav>
  );
}

export interface AnimatedNavItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  icon?: ReactNode;
  badge?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

export function AnimatedNavItem({
  active = false,
  icon,
  badge,
  className,
  children,
  ref,
  ...rest
}: AnimatedNavItemProps) {
  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      aria-selected={active}
      tabIndex={active ? 0 : -1}
      data-active={active ? 'true' : undefined}
      className={cx('ts-animated-nav-item', active && 'ts-animated-nav-item--active', className)}
      {...rest}
    >
      {icon && <span className="ts-animated-nav-icon">{icon}</span>}
      <span>{children}</span>
      {badge && <span className="ts-animated-nav-badge">{badge}</span>}
    </button>
  );
}
