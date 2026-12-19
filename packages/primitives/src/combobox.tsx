'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ChangeEvent,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import type { Placement } from '@floating-ui/dom';
import { useControllableState, useId, useIsomorphicLayoutEffect } from '@tessera-ui/hooks';
import { composeRefs, KEYS, wrapIndex } from '@tessera-ui/utils';
import { createPrimitiveContext } from './context.tsx';
import { DismissableLayer } from './dismissable-layer.tsx';
import { computeFloatingPosition } from './floating.ts';
import { Portal, type PortalProps } from './portal.tsx';
import { Presence } from './presence.tsx';
import { Slot } from './slot.tsx';

interface ComboboxOptionRecord {
  id: string;
  value: string;
  label: string;
  disabled: boolean;
  node: HTMLElement;
}

interface ComboboxContextValue {
  value: string;
  selectValue: (value: string, label?: string) => void;
  inputValue: string;
  setInputValue: (val: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  disabled: boolean;
  required: boolean;
  filterItems: boolean;
  listboxId: string;
  anchorRef: RefObject<HTMLDivElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  triggerRef: RefObject<HTMLButtonElement | null>;
  highlightedValue: string | null;
  highlightedId: string | null;
  setHighlightedValue: (val: string | null) => void;
  registerVisibleOption: (record: ComboboxOptionRecord) => () => void;
  visibleCount: number;
  moveHighlight: (direction: -1 | 1 | 'home' | 'end') => void;
  commitHighlighted: () => void;
  clearSelection: () => void;
}

const [ComboboxProvider, useComboboxContext] =
  createPrimitiveContext<ComboboxContextValue>('Combobox');

interface ComboboxItemContextValue {
  selected: boolean;
  highlighted: boolean;
  disabled: boolean;
}

const [ComboboxItemProvider, useComboboxItemContext] =
  createPrimitiveContext<ComboboxItemContextValue>('ComboboxItem');

export interface ComboboxProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  inputValue?: string;
  defaultInputValue?: string;
  onInputValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  filterItems?: boolean;
  children: ReactNode;
}

export function Combobox({
  value,
  defaultValue = '',
  onValueChange,
  inputValue,
  defaultInputValue = '',
  onInputValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  required = false,
  name,
  filterItems = true,
  children,
}: ComboboxProps) {
  const [selectedValue, setSelectedValue] = useControllableState({
    prop: value,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const [query, setQuery] = useControllableState({
    prop: inputValue,
    defaultProp: defaultInputValue || defaultValue,
    onChange: onInputValueChange,
  });

  const [isOpen, setIsOpen] = useControllableState({
    prop: open,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });

  const [highlighted, setHighlighted] = useState<{ value: string; id: string } | null>(null);
  const [visibleCount, setVisibleCount] = useState(0);

  const listboxId = useId();
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const optionsRef = useRef<Map<string, ComboboxOptionRecord>>(new Map());

  const getOrderedEnabled = useCallback(() => {
    return Array.from(optionsRef.current.values())
      .filter((item) => !item.disabled)
      .sort((a, b) => {
        if (a.node === b.node) return 0;
        const pos = a.node.compareDocumentPosition(b.node);
        return pos & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });
  }, []);

  const syncHighlightAndCount = useCallback(() => {
    const allCount = optionsRef.current.size;
    const ordered = getOrderedEnabled();
    setVisibleCount((prev) => (prev === allCount ? prev : allCount));
    setHighlighted((prev) => {
      const match =
        (prev ? ordered.find((o) => o.value === prev.value) : null) ?? ordered[0] ?? null;
      const next = match ? { value: match.value, id: match.id } : null;
      if (prev?.value === next?.value && prev?.id === next?.id) return prev;
      return next;
    });
  }, [getOrderedEnabled]);

  const registerVisibleOption = useCallback(
    (record: ComboboxOptionRecord) => {
      optionsRef.current.set(record.value, record);
      syncHighlightAndCount();
      return () => {
        optionsRef.current.delete(record.value);
        syncHighlightAndCount();
      };
    },
    [syncHighlightAndCount],
  );

  const moveHighlight = useCallback(
    (direction: -1 | 1 | 'home' | 'end') => {
      const ordered = getOrderedEnabled();
      if (ordered.length === 0) return;
      let targetIdx: number;
      if (direction === 'home') targetIdx = 0;
      else if (direction === 'end') targetIdx = ordered.length - 1;
      else {
        const currentIdx = ordered.findIndex((o) => o.value === highlighted?.value);
        const base = currentIdx === -1 ? (direction === 1 ? -1 : 0) : currentIdx;
        targetIdx = wrapIndex(base + direction, ordered.length, true);
      }
      const target = ordered[targetIdx];
      if (target) {
        setHighlighted({ value: target.value, id: target.id });
      }
    },
    [getOrderedEnabled, highlighted],
  );

  const selectValue = useCallback(
    (nextValue: string, label?: string) => {
      setSelectedValue(nextValue);
      setQuery(label ?? optionsRef.current.get(nextValue)?.label ?? nextValue);
      setIsOpen(false);
    },
    [setSelectedValue, setQuery, setIsOpen],
  );

  const commitHighlighted = useCallback(() => {
    const record = highlighted ? optionsRef.current.get(highlighted.value) : getOrderedEnabled()[0];
    if (record && !record.disabled) {
      selectValue(record.value, record.label);
    }
  }, [highlighted, getOrderedEnabled, selectValue]);

  const clearSelection = useCallback(() => {
    setSelectedValue('');
    setQuery('');
    setIsOpen(false);
    inputRef.current?.focus();
  }, [setSelectedValue, setQuery, setIsOpen]);

  const ctx = useMemo<ComboboxContextValue>(
    () => ({
      value: selectedValue,
      selectValue,
      inputValue: query,
      setInputValue: setQuery,
      open: isOpen,
      setOpen: setIsOpen,
      disabled,
      required,
      filterItems,
      listboxId,
      anchorRef,
      inputRef,
      triggerRef,
      highlightedValue: highlighted?.value ?? null,
      highlightedId: highlighted?.id ?? null,
      setHighlightedValue: (val: string | null) => {
        if (!val) {
          setHighlighted(null);
          return;
        }
        const id = optionsRef.current.get(val)?.id;
        setHighlighted(id ? { value: val, id } : null);
      },
      registerVisibleOption,
      visibleCount,
      moveHighlight,
      commitHighlighted,
      clearSelection,
    }),
    [
      selectedValue,
      selectValue,
      query,
      setQuery,
      isOpen,
      setIsOpen,
      disabled,
      required,
      filterItems,
      listboxId,
      highlighted,
      registerVisibleOption,
      visibleCount,
      moveHighlight,
      commitHighlighted,
      clearSelection,
    ],
  );

  return (
    <ComboboxProvider value={ctx}>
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
    </ComboboxProvider>
  );
}

export function ComboboxAnchor({
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  const ctx = useComboboxContext('ComboboxAnchor');
  return (
    <div ref={composeRefs(ref, ctx.anchorRef)} {...rest}>
      {children}
    </div>
  );
}

export type ComboboxInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue'
> & {
  ref?: Ref<HTMLInputElement>;
};

export function ComboboxInput({
  disabled = false,
  onChange,
  onKeyDown,
  ref,
  ...rest
}: ComboboxInputProps) {
  const ctx = useComboboxContext('ComboboxInput');
  const isDisabled = ctx.disabled || disabled;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    ctx.setInputValue(event.target.value);
    if (!ctx.open) {
      ctx.setOpen(true);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || isDisabled) return;

    if (event.key === KEYS.ArrowDown) {
      event.preventDefault();
      if (!ctx.open) {
        ctx.setOpen(true);
      } else {
        ctx.moveHighlight(1);
      }
    } else if (event.key === KEYS.ArrowUp) {
      event.preventDefault();
      if (!ctx.open) {
        ctx.setOpen(true);
      } else {
        ctx.moveHighlight(-1);
      }
    } else if (event.key === KEYS.Home && ctx.open) {
      event.preventDefault();
      ctx.moveHighlight('home');
    } else if (event.key === KEYS.End && ctx.open) {
      event.preventDefault();
      ctx.moveHighlight('end');
    } else if (event.key === KEYS.Enter && ctx.open) {
      event.preventDefault();
      ctx.commitHighlighted();
    } else if (event.key === KEYS.Escape && ctx.open) {
      event.preventDefault();
      ctx.setOpen(false);
    }
  };

  return (
    <input
      ref={composeRefs(ref, ctx.inputRef)}
      type="text"
      role="combobox"
      aria-autocomplete="list"
      aria-expanded={ctx.open}
      aria-controls={ctx.listboxId}
      aria-activedescendant={ctx.open && ctx.highlightedId ? ctx.highlightedId : undefined}
      aria-required={ctx.required || undefined}
      disabled={isDisabled}
      value={ctx.inputValue}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      {...rest}
    />
  );
}

export interface ComboboxTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function ComboboxTrigger({
  asChild = false,
  disabled = false,
  onClick,
  children,
  ref,
  ...rest
}: ComboboxTriggerProps) {
  const ctx = useComboboxContext('ComboboxTrigger');
  const isDisabled = ctx.disabled || disabled;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented && !isDisabled) {
      ctx.setOpen(!ctx.open);
      ctx.inputRef.current?.focus();
    }
  };

  const shared = {
    type: 'button' as const,
    tabIndex: -1,
    disabled: isDisabled,
    'aria-expanded': ctx.open,
    'aria-controls': ctx.listboxId,
    'data-state': ctx.open ? 'open' : 'closed',
    onClick: handleClick,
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

export function ComboboxClear({
  onClick,
  children,
  ref,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> }) {
  const ctx = useComboboxContext('ComboboxClear');
  return (
    <button
      ref={ref}
      type="button"
      disabled={ctx.disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) {
          ctx.clearSelection();
        }
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

export function ComboboxPortal({ children, container }: PortalProps) {
  const ctx = useComboboxContext('ComboboxPortal');
  return (
    <Presence present={ctx.open}>
      {() => <Portal container={container}>{children}</Portal>}
    </Presence>
  );
}

export interface ComboboxContentProps extends HTMLAttributes<HTMLDivElement> {
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  ref?: Ref<HTMLDivElement>;
}

export function ComboboxContent({
  side = 'bottom',
  align = 'start',
  sideOffset = 6,
  style,
  children,
  ref,
  ...rest
}: ComboboxContentProps) {
  const ctx = useComboboxContext('ComboboxContent');
  const floatingRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ x: number; y: number; placement: Placement }>({
    x: 0,
    y: 0,
    placement: align === 'center' ? side : (`${side}-${align}` as Placement),
  });

  useEffect(() => {
    if (!ctx.open) return;
    const reference = ctx.anchorRef.current ?? ctx.inputRef.current;
    const floating = floatingRef.current;
    if (!reference || !floating) return;

    let active = true;
    const placement: Placement = align === 'center' ? side : (`${side}-${align}` as Placement);
    void computeFloatingPosition(reference, floating, { placement, sideOffset }).then((pos) => {
      if (active) setCoords({ x: pos.x, y: pos.y, placement: pos.placement });
    });
    return () => {
      active = false;
    };
  }, [ctx.open, ctx.anchorRef, ctx.inputRef, side, align, sideOffset]);

  const handleDismiss = useCallback(() => {
    ctx.setOpen(false);
  }, [ctx]);

  return (
    <Presence present={ctx.open}>
      {({ ref: presenceRef, dataState }) => (
        <DismissableLayer onDismiss={handleDismiss} ignoredRefs={[ctx.inputRef, ctx.triggerRef]}>
          <div
            ref={composeRefs(ref, floatingRef, presenceRef as Ref<HTMLDivElement>)}
            id={ctx.listboxId}
            role="listbox"
            data-state={dataState}
            data-side={coords.placement.split('-')[0]}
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
        </DismissableLayer>
      )}
    </Presence>
  );
}

export function ComboboxEmpty({
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  const ctx = useComboboxContext('ComboboxEmpty');
  if (ctx.visibleCount > 0) return null;
  return (
    <div ref={ref} role="status" {...rest}>
      {children}
    </div>
  );
}

export function ComboboxGroup({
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

export function ComboboxLabel({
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

export interface ComboboxItemProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  label?: string;
  disabled?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export function ComboboxItem({
  value,
  label,
  disabled = false,
  onMouseDown,
  onMouseEnter,
  onClick,
  children,
  ref,
  ...rest
}: ComboboxItemProps) {
  const ctx = useComboboxContext('ComboboxItem');
  const optionId = useId();
  const itemRef = useRef<HTMLDivElement | null>(null);
  const resolvedLabel = label ?? (typeof children === 'string' ? children : value);

  const normalizedQuery = ctx.inputValue.trim().toLowerCase();
  const isVisible =
    !ctx.filterItems ||
    !normalizedQuery ||
    resolvedLabel.toLowerCase().includes(normalizedQuery) ||
    value.toLowerCase().includes(normalizedQuery);

  useIsomorphicLayoutEffect(() => {
    const node = itemRef.current;
    if (!node || !isVisible) return;
    return ctx.registerVisibleOption({
      id: optionId,
      value,
      label: resolvedLabel,
      disabled,
      node,
    });
  }, [ctx.registerVisibleOption, isVisible, optionId, value, resolvedLabel, disabled]);

  const selected = ctx.value === value;
  const highlighted = ctx.highlightedValue === value;
  const itemCtx = useMemo(
    () => ({ selected, highlighted, disabled }),
    [selected, highlighted, disabled],
  );

  if (!isVisible) {
    return null;
  }

  return (
    <ComboboxItemProvider value={itemCtx}>
      <div
        ref={composeRefs(ref, itemRef)}
        id={optionId}
        role="option"
        aria-selected={selected}
        aria-disabled={disabled || undefined}
        data-state={selected ? 'checked' : 'unchecked'}
        data-highlighted={highlighted ? '' : undefined}
        data-disabled={disabled ? '' : undefined}
        onMouseDown={(e) => {
          onMouseDown?.(e);
          e.preventDefault();
        }}
        onMouseEnter={(e) => {
          onMouseEnter?.(e);
          if (!disabled) ctx.setHighlightedValue(value);
        }}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented && !disabled) {
            ctx.selectValue(value, resolvedLabel);
          }
        }}
        {...rest}
      >
        {children}
      </div>
    </ComboboxItemProvider>
  );
}

export function ComboboxItemText({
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

export function ComboboxItemIndicator({
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { ref?: Ref<HTMLSpanElement> }) {
  const item = useComboboxItemContext('ComboboxItemIndicator');
  if (!item.selected) return null;
  return (
    <span ref={ref} aria-hidden="true" {...rest}>
      {children}
    </span>
  );
}
