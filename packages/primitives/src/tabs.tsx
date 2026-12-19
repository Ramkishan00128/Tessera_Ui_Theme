'use client';

import {
  useMemo,
  type ButtonHTMLAttributes,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useTesseraConfig } from '@tessera-ui/core';
import { useControllableState, useId } from '@tessera-ui/hooks';
import { isActivationKey } from '@tessera-ui/utils';
import { createPrimitiveContext } from './context.tsx';
import { RovingFocusGroup, RovingFocusItem } from './roving-focus.tsx';
import { Slot } from './slot.tsx';

export type TabsOrientation = 'horizontal' | 'vertical';
export type TabsActivationMode = 'automatic' | 'manual';

interface TabsContextValue {
  baseId: string;
  value: string;
  onValueChange: (value: string) => void;
  orientation: TabsOrientation;
  dir: 'ltr' | 'rtl';
  activationMode: TabsActivationMode;
}

const [TabsProvider, useTabsContext] = createPrimitiveContext<TabsContextValue>('Tabs');

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'dir'> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: TabsOrientation;
  dir?: 'ltr' | 'rtl';
  activationMode?: TabsActivationMode;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

export function Tabs({
  value,
  defaultValue = '',
  onValueChange,
  orientation = 'horizontal',
  dir,
  activationMode = 'automatic',
  children,
  ref,
  ...rest
}: TabsProps) {
  const config = useTesseraConfig();
  const resolvedDir = dir ?? config.dir;
  const baseId = useId();
  const [selectedValue, setSelectedValue] = useControllableState({
    prop: value,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const ctxValue = useMemo<TabsContextValue>(
    () => ({
      baseId,
      value: selectedValue,
      onValueChange: setSelectedValue,
      orientation,
      dir: resolvedDir,
      activationMode,
    }),
    [baseId, selectedValue, setSelectedValue, orientation, resolvedDir, activationMode],
  );

  return (
    <TabsProvider value={ctxValue}>
      <div ref={ref} dir={resolvedDir} data-orientation={orientation} {...rest}>
        {children}
      </div>
    </TabsProvider>
  );
}

export interface TabsListProps extends Omit<HTMLAttributes<HTMLDivElement>, 'dir'> {
  loop?: boolean;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

export function TabsList({ loop = true, children, ref, ...rest }: TabsListProps) {
  const ctx = useTabsContext('TabsList');

  return (
    <RovingFocusGroup
      ref={ref}
      role="tablist"
      aria-orientation={ctx.orientation}
      orientation={ctx.orientation}
      dir={ctx.dir}
      loop={loop}
      currentTabStopId={ctx.value || null}
      onCurrentTabStopIdChange={(id) => {
        if (ctx.activationMode === 'automatic' && id) {
          ctx.onValueChange(id);
        }
      }}
      {...rest}
    >
      {children}
    </RovingFocusGroup>
  );
}

function makeTabId(baseId: string, value: string): string {
  return `${baseId}-tab-${value}`;
}

function makePanelId(baseId: string, value: string): string {
  return `${baseId}-panel-${value}`;
}

export interface TabsTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function TabsTrigger({
  value,
  disabled = false,
  asChild = false,
  onClick,
  onFocus,
  onKeyDown,
  children,
  ref,
  ...rest
}: TabsTriggerProps) {
  const ctx = useTabsContext('TabsTrigger');
  const isSelected = ctx.value === value;
  const tabId = makeTabId(ctx.baseId, value);
  const panelId = makePanelId(ctx.baseId, value);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented && !disabled) {
      ctx.onValueChange(value);
    }
  };

  const handleFocus = (event: FocusEvent<HTMLButtonElement>) => {
    onFocus?.(event);
    if (!disabled && ctx.activationMode === 'automatic') {
      ctx.onValueChange(value);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (!event.defaultPrevented && !disabled && isActivationKey(event.key)) {
      event.preventDefault();
      ctx.onValueChange(value);
    }
  };

  const triggerProps = {
    type: 'button' as const,
    role: 'tab' as const,
    id: tabId,
    disabled,
    'aria-selected': isSelected,
    'aria-controls': panelId,
    'data-state': isSelected ? 'active' : 'inactive',
    'data-disabled': disabled ? '' : undefined,
    onClick: handleClick,
    onFocus: handleFocus,
    onKeyDown: handleKeyDown,
    ...rest,
  };

  return (
    <RovingFocusItem asChild tabStopId={value} disabled={disabled}>
      {asChild ? (
        <Slot ref={ref as Ref<HTMLElement>} {...triggerProps}>
          {children}
        </Slot>
      ) : (
        <button ref={ref} {...triggerProps}>
          {children}
        </button>
      )}
    </RovingFocusItem>
  );
}

export interface TabsContentProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  forceMount?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export function TabsContent({
  value,
  forceMount = false,
  children,
  ref,
  ...rest
}: TabsContentProps) {
  const ctx = useTabsContext('TabsContent');
  const isSelected = ctx.value === value;
  const tabId = makeTabId(ctx.baseId, value);
  const panelId = makePanelId(ctx.baseId, value);

  if (!isSelected && !forceMount) {
    return null;
  }

  return (
    <div
      ref={ref}
      role="tabpanel"
      id={panelId}
      aria-labelledby={tabId}
      hidden={!isSelected}
      tabIndex={isSelected ? 0 : -1}
      data-state={isSelected ? 'active' : 'inactive'}
      data-orientation={ctx.orientation}
      {...rest}
    >
      {children}
    </div>
  );
}
