'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import type { Placement } from '@floating-ui/dom';
import {
  useControllableState,
  useId,
  useIsomorphicLayoutEffect,
  useTypeahead,
} from '@tessera-ui/hooks';
import {
  composeRefs,
  findTypeaheadMatch,
  isActivationKey,
  KEYS,
  wrapIndex,
} from '@tessera-ui/utils';
import { createPrimitiveContext } from './context.tsx';
import { DismissableLayer } from './dismissable-layer.tsx';
import { computeFloatingPosition } from './floating.ts';
import { FocusScope } from './focus-scope.tsx';
import { Portal, type PortalProps } from './portal.tsx';
import { Presence } from './presence.tsx';
import { Slot } from './slot.tsx';

interface SelectItemRecord {
  value: string;
  label: string;
  node: HTMLElement;
  disabled: boolean;
}

interface SelectContextValue {
  value: string;
  onSelectValue: (value: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  disabled: boolean;
  required: boolean;
  listboxId: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
  selectedLabel: string;
  registerOption: (record: SelectItemRecord) => () => void;
  moveOptionFocus: (from: HTMLElement, direction: -1 | 1 | 'home' | 'end') => void;
  focusOptionByTypeahead: (char: string, current: HTMLElement | null) => void;
  focusInitialOption: () => void;
}

const [SelectProvider, useSelectContext] = createPrimitiveContext<SelectContextValue>('Select');

interface SelectItemContextValue {
  value: string;
  selected: boolean;
  disabled: boolean;
}

const [SelectItemProvider, useSelectItemContext] =
  createPrimitiveContext<SelectItemContextValue>('SelectItem');

export interface SelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  children: ReactNode;
}

export function Select({
  value,
  defaultValue = '',
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  required = false,
  name,
  children,
}: SelectProps) {
  const [selectedValue, setSelectedValue] = useControllableState({
    prop: value,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const [isOpen, setIsOpen] = useControllableState({
    prop: open,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });

  const listboxId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const optionsRef = useRef<Map<string, SelectItemRecord>>(new Map());
  const [labelMap, setLabelMap] = useState<Record<string, string>>({});
  const typeahead = useTypeahead(500);

  const registerOption = useCallback((record: SelectItemRecord) => {
    optionsRef.current.set(record.value, record);
    queueMicrotask(() => {
      setLabelMap((prev) =>
        prev[record.value] === record.label ? prev : { ...prev, [record.value]: record.label },
      );
    });
    return () => {
      optionsRef.current.delete(record.value);
    };
  }, []);

  const getOrderedEnabled = useCallback(() => {
    return Array.from(optionsRef.current.values())
      .filter((item) => !item.disabled)
      .sort((a, b) => {
        if (a.node === b.node) return 0;
        const pos = a.node.compareDocumentPosition(b.node);
        return pos & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });
  }, []);

  const moveOptionFocus = useCallback(
    (from: HTMLElement, direction: -1 | 1 | 'home' | 'end') => {
      const ordered = getOrderedEnabled();
      if (ordered.length === 0) return;

      let targetIdx: number;
      if (direction === 'home') targetIdx = 0;
      else if (direction === 'end') targetIdx = ordered.length - 1;
      else {
        const idx = ordered.findIndex((o) => o.node === from);
        const base = idx === -1 ? 0 : idx;
        targetIdx = wrapIndex(base + direction, ordered.length, true);
      }
      ordered[targetIdx]?.node.focus();
    },
    [getOrderedEnabled],
  );

  const focusOptionByTypeahead = useCallback(
    (char: string, current: HTMLElement | null) => {
      const ordered = getOrderedEnabled();
      if (ordered.length === 0) return;
      const query = typeahead.pushCharacter(char);
      const currentIdx = current ? ordered.findIndex((o) => o.node === current) : -1;
      const matchIdx = findTypeaheadMatch(ordered, query, (o) => o.label, currentIdx);
      if (matchIdx !== -1) {
        ordered[matchIdx]?.node.focus();
      }
    },
    [getOrderedEnabled, typeahead],
  );

  const focusInitialOption = useCallback(() => {
    const ordered = getOrderedEnabled();
    if (ordered.length === 0) return;
    const active = ordered.find((o) => o.value === selectedValue) ?? ordered[0];
    active?.node.focus();
  }, [getOrderedEnabled, selectedValue]);

  const onSelectValue = useCallback(
    (next: string) => {
      setSelectedValue(next);
      setIsOpen(false);
    },
    [setSelectedValue, setIsOpen],
  );

  const selectedLabel = labelMap[selectedValue] ?? selectedValue;

  const ctx = useMemo<SelectContextValue>(
    () => ({
      value: selectedValue,
      onSelectValue,
      open: isOpen,
      onOpenChange: setIsOpen,
      disabled,
      required,
      listboxId,
      triggerRef,
      selectedLabel,
      registerOption,
      moveOptionFocus,
      focusOptionByTypeahead,
      focusInitialOption,
    }),
    [
      selectedValue,
      onSelectValue,
      isOpen,
      setIsOpen,
      disabled,
      required,
      listboxId,
      selectedLabel,
      registerOption,
      moveOptionFocus,
      focusOptionByTypeahead,
      focusInitialOption,
    ],
  );

  return (
    <SelectProvider value={ctx}>
      {children}
      {name ? (
        <input
          type="hidden"
          name={name}
          value={selectedValue}
          disabled={disabled}
          required={required}
        />
      ) : null}
    </SelectProvider>
  );
}

export interface SelectTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function SelectTrigger({
  asChild = false,
  disabled = false,
  onClick,
  onKeyDown,
  children,
  ref,
  ...rest
}: SelectTriggerProps) {
  const ctx = useSelectContext('SelectTrigger');
  const isDisabled = ctx.disabled || disabled;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented && !isDisabled) {
      ctx.onOpenChange(!ctx.open);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || isDisabled) return;
    if (event.key === KEYS.ArrowDown || event.key === KEYS.ArrowUp || isActivationKey(event.key)) {
      event.preventDefault();
      ctx.onOpenChange(true);
    }
  };

  const shared = {
    type: 'button' as const,
    role: 'combobox' as const,
    disabled: isDisabled,
    'aria-haspopup': 'listbox' as const,
    'aria-expanded': ctx.open,
    'aria-controls': ctx.listboxId,
    'aria-required': ctx.required || undefined,
    'data-state': ctx.open ? 'open' : 'closed',
    'data-disabled': isDisabled ? '' : undefined,
    'data-placeholder': ctx.value === '' ? '' : undefined,
    onClick: handleClick,
    onKeyDown: handleKeyDown,
    ...rest,
  };

  if (asChild) {
    return (
      <Slot
        ref={composeRefs(ref as Ref<HTMLElement>, ctx.triggerRef as Ref<HTMLElement>)}
        {...shared}
      >
        {children}
      </Slot>
    );
  }

  return (
    <button ref={composeRefs(ref, ctx.triggerRef)} {...shared}>
      {children}
    </button>
  );
}

export function SelectValue({
  placeholder = '',
  children,
}: {
  placeholder?: string;
  children?: ReactNode;
}) {
  const ctx = useSelectContext('SelectValue');
  if (children !== undefined) {
    return <span>{children}</span>;
  }
  return <span>{ctx.value ? ctx.selectedLabel : placeholder}</span>;
}

export function SelectPortal({ children, container }: PortalProps) {
  const ctx = useSelectContext('SelectPortal');
  return (
    <Presence present={ctx.open}>
      {() => <Portal container={container}>{children}</Portal>}
    </Presence>
  );
}

export interface SelectContentProps extends HTMLAttributes<HTMLDivElement> {
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  ref?: Ref<HTMLDivElement>;
}

export function SelectContent({
  side = 'bottom',
  align = 'start',
  sideOffset = 6,
  style,
  onKeyDown,
  children,
  ref,
  ...rest
}: SelectContentProps) {
  const ctx = useSelectContext('SelectContent');
  const floatingRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ x: number; y: number; placement: Placement }>({
    x: 0,
    y: 0,
    placement: align === 'center' ? side : (`${side}-${align}` as Placement),
  });

  useEffect(() => {
    if (!ctx.open) return;
    const reference = ctx.triggerRef.current;
    const floating = floatingRef.current;
    if (!reference || !floating) return;

    let active = true;
    const placement: Placement = align === 'center' ? side : (`${side}-${align}` as Placement);
    void computeFloatingPosition(reference, floating, { placement, sideOffset }).then((pos) => {
      if (active) setCoords({ x: pos.x, y: pos.y, placement: pos.placement });
    });

    const raf = window.requestAnimationFrame(() => {
      ctx.focusInitialOption();
    });

    return () => {
      active = false;
      window.cancelAnimationFrame(raf);
    };
  }, [ctx, side, align, sideOffset]);

  const handleDismiss = useCallback(() => {
    ctx.onOpenChange(false);
  }, [ctx]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const current = document.activeElement as HTMLElement | null;

    if (event.key === KEYS.ArrowDown) {
      event.preventDefault();
      if (current) ctx.moveOptionFocus(current, 1);
    } else if (event.key === KEYS.ArrowUp) {
      event.preventDefault();
      if (current) ctx.moveOptionFocus(current, -1);
    } else if (event.key === KEYS.Home) {
      event.preventDefault();
      if (current) ctx.moveOptionFocus(current, 'home');
    } else if (event.key === KEYS.End) {
      event.preventDefault();
      if (current) ctx.moveOptionFocus(current, 'end');
    } else if (event.key === KEYS.Tab) {
      ctx.onOpenChange(false);
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      ctx.focusOptionByTypeahead(event.key, current);
    }
  };

  return (
    <Presence present={ctx.open}>
      {({ ref: presenceRef, dataState }) => (
        <DismissableLayer onDismiss={handleDismiss} ignoredRefs={[ctx.triggerRef]}>
          <FocusScope trapped={false} restoreFocus finalFocusRef={ctx.triggerRef}>
            <div
              ref={composeRefs(ref, floatingRef, presenceRef as Ref<HTMLDivElement>)}
              id={ctx.listboxId}
              role="listbox"
              data-state={dataState}
              data-side={coords.placement.split('-')[0]}
              tabIndex={-1}
              onKeyDown={handleKeyDown}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                transform: `translate3d(${Math.round(coords.x)}px, ${Math.round(coords.y)}px, 0)`,
                ...style,
              }}
              {...rest}
            >
              {children}
            </div>
          </FocusScope>
        </DismissableLayer>
      )}
    </Presence>
  );
}

export function SelectViewport({
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} {...rest}>
      {children}
    </div>
  );
}

export function SelectGroup({
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} role="group" {...rest}>
      {children}
    </div>
  );
}

export function SelectLabel({
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} {...rest}>
      {children}
    </div>
  );
}

export function SelectSeparator({
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return <div ref={ref} role="separator" aria-hidden="true" {...rest} />;
}

export interface SelectItemProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  disabled?: boolean;
  textValue?: string;
  ref?: Ref<HTMLDivElement>;
}

export function SelectItem({
  value,
  disabled = false,
  textValue,
  onClick,
  onKeyDown,
  children,
  ref,
  ...rest
}: SelectItemProps) {
  const ctx = useSelectContext('SelectItem');
  const itemRef = useRef<HTMLDivElement | null>(null);
  const selected = ctx.value === value;

  useIsomorphicLayoutEffect(() => {
    const node = itemRef.current;
    if (!node) return;
    const label = textValue ?? node.textContent ?? value;
    return ctx.registerOption({ value, label, node, disabled });
  }, [ctx.registerOption, value, textValue, disabled, children]);

  const select = () => {
    if (disabled) return;
    ctx.onSelectValue(value);
  };

  const itemCtx = useMemo(() => ({ value, selected, disabled }), [value, selected, disabled]);

  return (
    <SelectItemProvider value={itemCtx}>
      <div
        ref={composeRefs(ref, itemRef)}
        role="option"
        aria-selected={selected}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? undefined : -1}
        data-state={selected ? 'checked' : 'unchecked'}
        data-disabled={disabled ? '' : undefined}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) select();
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (!e.defaultPrevented && isActivationKey(e.key)) {
            e.preventDefault();
            select();
          }
        }}
        {...rest}
      >
        {children}
      </div>
    </SelectItemProvider>
  );
}

export function SelectItemText({
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { ref?: Ref<HTMLSpanElement> }) {
  return (
    <span ref={ref} {...rest}>
      {children}
    </span>
  );
}

export function SelectItemIndicator({
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { ref?: Ref<HTMLSpanElement> }) {
  const item = useSelectItemContext('SelectItemIndicator');
  if (!item.selected) return null;
  return (
    <span ref={ref} aria-hidden="true" {...rest}>
      {children}
    </span>
  );
}
