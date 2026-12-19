'use client';

import {
  useCallback,
  useMemo,
  useRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useTesseraConfig } from '@tessera-ui/core';
import { useControllableState, useId, useIsomorphicLayoutEffect } from '@tessera-ui/hooks';
import { composeRefs, KEYS, wrapIndex } from '@tessera-ui/utils';
import { createPrimitiveContext } from './context.tsx';
import { Presence } from './presence.tsx';
import { Slot } from './slot.tsx';

interface AccordionContextValue {
  type: 'single' | 'multiple';
  openValues: string[];
  toggleValue: (itemValue: string) => void;
  disabled: boolean;
  registerTrigger: (node: HTMLButtonElement) => () => void;
  moveTriggerFocus: (current: HTMLButtonElement, key: string) => void;
}

const [AccordionProvider, useAccordionContext] =
  createPrimitiveContext<AccordionContextValue>('Accordion');

interface AccordionItemContextValue {
  value: string;
  open: boolean;
  disabled: boolean;
  triggerId: string;
  contentId: string;
}

const [AccordionItemProvider, useAccordionItemContext] =
  createPrimitiveContext<AccordionItemContextValue>('AccordionItem');

export interface AccordionBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'dir'> {
  disabled?: boolean;
  dir?: 'ltr' | 'rtl';
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

export interface AccordionSingleProps extends AccordionBaseProps {
  type?: 'single';
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  collapsible?: boolean;
}

export interface AccordionMultipleProps extends AccordionBaseProps {
  type: 'multiple';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  collapsible?: never;
}

export type AccordionProps = AccordionSingleProps | AccordionMultipleProps;

export function Accordion(props: AccordionProps) {
  const { type = 'single', disabled = false, dir, children, ref, ...rest } = props;
  const config = useTesseraConfig();
  const resolvedDir = dir ?? config.dir;

  const singleValue = type === 'single' ? (props as AccordionSingleProps).value : undefined;
  const singleDefault =
    type === 'single' ? ((props as AccordionSingleProps).defaultValue ?? '') : '';
  const singleOnChange =
    type === 'single' ? (props as AccordionSingleProps).onValueChange : undefined;
  const collapsible =
    type === 'single' ? ((props as AccordionSingleProps).collapsible ?? true) : true;

  const multiValue = type === 'multiple' ? (props as AccordionMultipleProps).value : undefined;
  const multiDefault =
    type === 'multiple' ? ((props as AccordionMultipleProps).defaultValue ?? []) : [];
  const multiOnChange =
    type === 'multiple' ? (props as AccordionMultipleProps).onValueChange : undefined;

  const [singleState, setSingleState] = useControllableState<string>({
    prop: singleValue,
    defaultProp: singleDefault,
    onChange: singleOnChange,
  });

  const [multiState, setMultiState] = useControllableState<string[]>({
    prop: multiValue,
    defaultProp: multiDefault,
    onChange: multiOnChange,
  });

  const triggersRef = useRef<Set<HTMLButtonElement>>(new Set());

  const registerTrigger = useCallback((node: HTMLButtonElement) => {
    triggersRef.current.add(node);
    return () => {
      triggersRef.current.delete(node);
    };
  }, []);

  const moveTriggerFocus = useCallback((current: HTMLButtonElement, key: string) => {
    const enabled = Array.from(triggersRef.current)
      .filter((el) => !el.disabled)
      .sort((a, b) => {
        if (a === b) return 0;
        const pos = a.compareDocumentPosition(b);
        return pos & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });
    const idx = enabled.indexOf(current);
    if (idx === -1 || enabled.length === 0) return;

    let nextIndex: number;
    if (key === KEYS.ArrowDown) nextIndex = wrapIndex(idx + 1, enabled.length, true);
    else if (key === KEYS.ArrowUp) nextIndex = wrapIndex(idx - 1, enabled.length, true);
    else if (key === KEYS.Home) nextIndex = 0;
    else if (key === KEYS.End) nextIndex = enabled.length - 1;
    else return;

    enabled[nextIndex]?.focus();
  }, []);

  const openValues = useMemo(
    () => (type === 'multiple' ? multiState : singleState ? [singleState] : []),
    [type, multiState, singleState],
  );

  const toggleValue = useCallback(
    (itemValue: string) => {
      if (type === 'multiple') {
        setMultiState((prev) =>
          prev.includes(itemValue) ? prev.filter((v) => v !== itemValue) : [...prev, itemValue],
        );
      } else {
        setSingleState((prev) => {
          if (prev === itemValue) {
            return collapsible ? '' : prev;
          }
          return itemValue;
        });
      }
    },
    [type, collapsible, setMultiState, setSingleState],
  );

  const divProps = { ...rest } as Record<string, unknown>;
  delete divProps.value;
  delete divProps.defaultValue;
  delete divProps.onValueChange;
  delete divProps.collapsible;

  const ctx = useMemo<AccordionContextValue>(
    () => ({
      type,
      openValues,
      toggleValue,
      disabled,
      registerTrigger,
      moveTriggerFocus,
    }),
    [type, openValues, toggleValue, disabled, registerTrigger, moveTriggerFocus],
  );

  return (
    <AccordionProvider value={ctx}>
      <div
        ref={ref}
        dir={resolvedDir}
        data-disabled={disabled ? '' : undefined}
        {...(divProps as HTMLAttributes<HTMLDivElement>)}
      >
        {children}
      </div>
    </AccordionProvider>
  );
}

export interface AccordionItemProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  disabled?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export function AccordionItem({
  value,
  disabled = false,
  children,
  ref,
  ...rest
}: AccordionItemProps) {
  const ctx = useAccordionContext('AccordionItem');
  const triggerId = useId();
  const contentId = useId();
  const open = ctx.openValues.includes(value);
  const itemDisabled = ctx.disabled || disabled;

  const itemCtx = useMemo<AccordionItemContextValue>(
    () => ({
      value,
      open,
      disabled: itemDisabled,
      triggerId,
      contentId,
    }),
    [value, open, itemDisabled, triggerId, contentId],
  );

  return (
    <AccordionItemProvider value={itemCtx}>
      <div
        ref={ref}
        data-state={open ? 'open' : 'closed'}
        data-disabled={itemDisabled ? '' : undefined}
        {...rest}
      >
        {children}
      </div>
    </AccordionItemProvider>
  );
}

export interface AccordionHeaderProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: 'h2' | 'h3' | 'h4';
  ref?: Ref<HTMLHeadingElement>;
}

export function AccordionHeader({ as = 'h3', children, ref, ...rest }: AccordionHeaderProps) {
  const item = useAccordionItemContext('AccordionHeader');
  const Tag = as;
  return (
    <Tag
      ref={ref}
      data-state={item.open ? 'open' : 'closed'}
      data-disabled={item.disabled ? '' : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export interface AccordionTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function AccordionTrigger({
  asChild = false,
  onClick,
  onKeyDown,
  children,
  ref,
  ...rest
}: AccordionTriggerProps) {
  const ctx = useAccordionContext('AccordionTrigger');
  const item = useAccordionItemContext('AccordionTrigger');
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    const el = triggerRef.current;
    if (!el) return;
    return ctx.registerTrigger(el);
  }, [ctx.registerTrigger]);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented && !item.disabled) {
      ctx.toggleValue(item.value);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !triggerRef.current) return;
    if (
      event.key === KEYS.ArrowDown ||
      event.key === KEYS.ArrowUp ||
      event.key === KEYS.Home ||
      event.key === KEYS.End
    ) {
      event.preventDefault();
      ctx.moveTriggerFocus(triggerRef.current, event.key);
    }
  };

  const shared = {
    type: 'button' as const,
    id: item.triggerId,
    disabled: item.disabled,
    'aria-expanded': item.open,
    'aria-controls': item.contentId,
    'data-state': item.open ? 'open' : 'closed',
    'data-disabled': item.disabled ? '' : undefined,
    onClick: handleClick,
    onKeyDown: handleKeyDown,
    ...rest,
  };

  if (asChild) {
    return (
      <Slot ref={composeRefs(ref as Ref<HTMLElement>, triggerRef as Ref<HTMLElement>)} {...shared}>
        {children}
      </Slot>
    );
  }

  return (
    <button ref={composeRefs(ref, triggerRef)} {...shared}>
      {children}
    </button>
  );
}

export interface AccordionContentProps extends HTMLAttributes<HTMLDivElement> {
  forceMount?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export function AccordionContent({
  forceMount = false,
  children,
  ref,
  ...rest
}: AccordionContentProps) {
  const item = useAccordionItemContext('AccordionContent');

  return (
    <Presence present={item.open || forceMount}>
      {({ ref: presenceRef, dataState }) => (
        <div
          ref={composeRefs(ref, presenceRef as Ref<HTMLDivElement>)}
          id={item.contentId}
          role="region"
          aria-labelledby={item.triggerId}
          hidden={!item.open}
          data-state={item.open ? 'open' : dataState}
          data-disabled={item.disabled ? '' : undefined}
          {...rest}
        >
          {children}
        </div>
      )}
    </Presence>
  );
}
