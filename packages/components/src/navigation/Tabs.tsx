'use client';

import {
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from 'react';
import { useIsomorphicLayoutEffect } from '@tessera-ui/hooks';
import { toMotionCssVars, useMotionConfig } from '@tessera-ui/motion';
import {
  Tabs as PrimitiveTabs,
  TabsContent as PrimitiveTabsContent,
  TabsList as PrimitiveTabsList,
  TabsTrigger as PrimitiveTabsTrigger,
  type TabsContentProps,
  type TabsListProps,
  type TabsProps,
  type TabsTriggerProps,
} from '@tessera-ui/primitives';
import { composeRefs, cx, isBrowser } from '@tessera-ui/utils';

export function Tabs({ className, ...rest }: TabsProps) {
  return <PrimitiveTabs className={cx('ts-tabs', className)} {...rest} />;
}

export interface StyledTabsListProps extends TabsListProps {
  indicatorVariant?: 'underline' | 'pill';
}

export function TabsList({
  indicatorVariant = 'pill',
  className,
  style,
  children,
  ref,
  ...rest
}: StyledTabsListProps) {
  const ctx = useMotionConfig();
  const resolved = ctx.resolvePreset('tabIndicator');
  const isStatic = resolved.disabled || resolved.reducedMotion;
  const listRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLSpanElement | null>(null);

  const syncIndicator = useCallback(() => {
    const list = listRef.current;
    const indicator = indicatorRef.current;
    if (!list || !indicator) return;
    const active = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (!active) {
      indicator.style.opacity = '0';
      return;
    }
    const x = active.offsetLeft;
    const y = active.offsetTop;
    const w = active.offsetWidth;
    const h = active.offsetHeight;
    indicator.style.opacity = '1';
    if (indicatorVariant === 'underline') {
      indicator.style.transform = `translate3d(${x}px, 0, 0)`;
      indicator.style.width = `${w}px`;
    } else {
      indicator.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      indicator.style.width = `${w}px`;
      indicator.style.height = `${h}px`;
    }
  }, [indicatorVariant]);

  useIsomorphicLayoutEffect(() => {
    syncIndicator();
  });

  useEffect(() => {
    const list = listRef.current;
    if (!list || !isBrowser) return;

    const mutationObserver = new MutationObserver(() => syncIndicator());
    mutationObserver.observe(list, {
      attributes: true,
      attributeFilter: ['aria-selected', 'data-state'],
      subtree: true,
      childList: true,
    });

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => syncIndicator());
      resizeObserver.observe(list);
    }

    return () => {
      mutationObserver.disconnect();
      resizeObserver?.disconnect();
    };
  }, [syncIndicator]);

  const vars: CSSProperties = {
    ...(isStatic ? undefined : toMotionCssVars(resolved)),
    ...style,
  };

  return (
    <PrimitiveTabsList
      ref={composeRefs(ref, listRef)}
      className={cx('ts-tabs-list', `ts-tabs-list--${indicatorVariant}`, className)}
      style={vars}
      {...rest}
    >
      <span
        ref={indicatorRef}
        aria-hidden="true"
        data-motion-preset={isStatic ? undefined : 'tabIndicator'}
        className={cx(
          'ts-tabs-indicator',
          `ts-tabs-indicator--${indicatorVariant}`,
          isStatic && 'ts-tabs-indicator--static',
        )}
      />
      {children}
    </PrimitiveTabsList>
  );
}

export function TabsTrigger({ className, ...rest }: TabsTriggerProps) {
  return <PrimitiveTabsTrigger className={cx('ts-tabs-trigger', className)} {...rest} />;
}

export function TabsContent({ className, ...rest }: TabsContentProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const isStatic = reducedMotion || !enabled;

  return (
    <PrimitiveTabsContent
      data-motion-reduced={isStatic ? 'true' : undefined}
      className={cx('ts-tabs-content', className)}
      {...rest}
    />
  );
}

export type { TabsProps, TabsListProps, TabsTriggerProps, TabsContentProps };
export type { ReactNode, Ref };
