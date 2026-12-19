'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useTesseraConfig } from '@tessera-ui/core';
import { useControllableState, useId, useIsomorphicLayoutEffect } from '@tessera-ui/hooks';
import {
  composeRefs,
  getOrientationArrowStep,
  wrapIndex,
  type NavigationOrientation,
} from '@tessera-ui/utils';
import { createPrimitiveContext } from './context.tsx';
import { Slot } from './slot.tsx';

interface RegisteredItem {
  id: string;
  node: HTMLElement;
  disabled: boolean;
}

interface RovingContextValue {
  orientation: NavigationOrientation;
  dir: 'ltr' | 'rtl';
  loop: boolean;
  activeTabStopId: string | null;
  setActiveTabStopId: (id: string) => void;
  registerItem: (id: string, node: HTMLElement, disabled: boolean) => () => void;
  moveFocus: (fromId: string, step: -1 | 1 | 'home' | 'end') => string | null;
}

const [RovingProvider, useRovingContext] =
  createPrimitiveContext<RovingContextValue>('RovingFocusGroup');

export interface RovingFocusGroupProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: NavigationOrientation;
  dir?: 'ltr' | 'rtl';
  loop?: boolean;
  currentTabStopId?: string | null;
  defaultCurrentTabStopId?: string | null;
  onCurrentTabStopIdChange?: (id: string | null) => void;
  asChild?: boolean;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

function sortByDomOrder(items: RegisteredItem[]): RegisteredItem[] {
  return [...items].sort((a, b) => {
    if (a.node === b.node) return 0;
    const pos = a.node.compareDocumentPosition(b.node);
    if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
    if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
    return 0;
  });
}

export function RovingFocusGroup({
  orientation = 'horizontal',
  dir,
  loop = true,
  currentTabStopId,
  defaultCurrentTabStopId = null,
  onCurrentTabStopIdChange,
  asChild = false,
  className,
  children,
  ref,
  ...rest
}: RovingFocusGroupProps) {
  const config = useTesseraConfig();
  const resolvedDir = dir ?? config.dir;
  const [currentId, setCurrentId] = useControllableState<string | null>({
    prop: currentTabStopId,
    defaultProp: defaultCurrentTabStopId,
    onChange: onCurrentTabStopIdChange,
  });

  const [fallbackFirstId, setFallbackFirstId] = useState<string | null>(null);
  const itemsRef = useRef<Map<string, RegisteredItem>>(new Map());
  const mountedRef = useRef(true);

  useIsomorphicLayoutEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const syncFallback = useCallback(() => {
    if (!mountedRef.current) return;
    const ordered = sortByDomOrder(Array.from(itemsRef.current.values())).filter(
      (i) => !i.disabled,
    );
    const nextFirst = ordered[0]?.id ?? null;
    setFallbackFirstId((prev) => (prev === nextFirst ? prev : nextFirst));
  }, []);

  const registerItem = useCallback(
    (id: string, node: HTMLElement, disabled: boolean) => {
      itemsRef.current.set(id, { id, node, disabled });
      syncFallback();
      return () => {
        itemsRef.current.delete(id);
        syncFallback();
      };
    },
    [syncFallback],
  );

  const moveFocus = useCallback(
    (fromId: string, step: -1 | 1 | 'home' | 'end'): string | null => {
      const ordered = sortByDomOrder(Array.from(itemsRef.current.values())).filter(
        (item) => !item.disabled,
      );
      if (ordered.length === 0) return null;

      let targetIndex: number;
      if (step === 'home') {
        targetIndex = 0;
      } else if (step === 'end') {
        targetIndex = ordered.length - 1;
      } else {
        const currentIndex = ordered.findIndex((item) => item.id === fromId);
        const base = currentIndex === -1 ? 0 : currentIndex;
        targetIndex = wrapIndex(base + step, ordered.length, loop);
      }

      const target = ordered[targetIndex];
      if (!target) return null;
      setCurrentId(target.id);
      target.node.focus();
      return target.id;
    },
    [loop, setCurrentId],
  );

  const activeTabStopId = currentId ?? fallbackFirstId;

  const setActiveTabStopId = useCallback(
    (id: string) => {
      setCurrentId(id);
    },
    [setCurrentId],
  );

  const contextValue = useMemo<RovingContextValue>(
    () => ({
      orientation,
      dir: resolvedDir,
      loop,
      activeTabStopId,
      setActiveTabStopId,
      registerItem,
      moveFocus,
    }),
    [orientation, resolvedDir, loop, activeTabStopId, setActiveTabStopId, registerItem, moveFocus],
  );

  if (asChild) {
    return (
      <RovingProvider value={contextValue}>
        <Slot
          ref={ref as Ref<HTMLElement>}
          dir={resolvedDir}
          data-orientation={orientation}
          className={className}
          {...rest}
        >
          {children}
        </Slot>
      </RovingProvider>
    );
  }

  return (
    <RovingProvider value={contextValue}>
      <div
        ref={ref}
        dir={resolvedDir}
        data-orientation={orientation}
        className={className}
        {...rest}
      >
        {children}
      </div>
    </RovingProvider>
  );
}

export interface RovingFocusItemProps extends HTMLAttributes<HTMLElement> {
  tabStopId?: string;
  disabled?: boolean;
  focusable?: boolean;
  asChild?: boolean;
  ref?: Ref<HTMLElement>;
  children?: ReactNode;
}

export function RovingFocusItem({
  tabStopId,
  disabled = false,
  focusable = true,
  asChild = false,
  onKeyDown,
  onFocus,
  children,
  ref,
  ...rest
}: RovingFocusItemProps) {
  const ctx = useRovingContext('RovingFocusItem');
  const generatedId = useId(tabStopId);
  const itemRef = useRef<HTMLElement | null>(null);
  const isCurrent = !disabled && focusable && ctx.activeTabStopId === generatedId;

  useIsomorphicLayoutEffect(() => {
    const node = itemRef.current;
    if (!node || !focusable) return;
    return ctx.registerItem(generatedId, node, disabled);
  }, [ctx.registerItem, generatedId, disabled, focusable]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;

    const step = getOrientationArrowStep(event.key, {
      orientation: ctx.orientation,
      dir: ctx.dir,
    });
    if (step !== null) {
      event.preventDefault();
      ctx.moveFocus(generatedId, step);
    }
  };

  const handleFocus = (event: FocusEvent<HTMLElement>) => {
    onFocus?.(event);
    if (!disabled && focusable) {
      ctx.setActiveTabStopId(generatedId);
    }
  };

  useEffect(() => {
    if (isCurrent && itemRef.current && itemRef.current.tabIndex !== 0) {
      itemRef.current.tabIndex = 0;
    }
  }, [isCurrent]);

  const sharedProps = {
    tabIndex: isCurrent ? 0 : -1,
    'data-orientation': ctx.orientation,
    'data-disabled': disabled ? '' : undefined,
    onKeyDown: handleKeyDown,
    onFocus: handleFocus,
    ...rest,
  };

  if (asChild) {
    return (
      <Slot ref={composeRefs(ref, itemRef)} {...sharedProps}>
        {children}
      </Slot>
    );
  }

  return (
    <span
      ref={composeRefs(ref as Ref<HTMLSpanElement>, itemRef as Ref<HTMLSpanElement>)}
      {...sharedProps}
    >
      {children}
    </span>
  );
}
