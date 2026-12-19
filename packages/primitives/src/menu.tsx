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
import { useTesseraConfig } from '@tessera-ui/core';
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

interface MenuContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contentId: string;
  triggerRef: RefObject<HTMLElement | null>;
  dir: 'ltr' | 'rtl';
}

const [MenuProvider, useMenuContext] = createPrimitiveContext<MenuContextValue>('Menu');

interface MenuItemsRegistryValue {
  registerItem: (node: HTMLElement, text: string, disabled: boolean) => () => void;
  moveFocus: (from: HTMLElement, direction: -1 | 1 | 'home' | 'end') => void;
  focusByTypeahead: (char: string, current: HTMLElement | null) => void;
  closeMenu: () => void;
  closeSubmenu?: () => void;
}

const [MenuRegistryProvider, useMenuRegistry] =
  createPrimitiveContext<MenuItemsRegistryValue>('MenuContent');

interface MenuSubContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subTriggerRef: RefObject<HTMLElement | null>;
  subContentId: string;
}

const [MenuSubProvider, useMenuSubContext] = createPrimitiveContext<MenuSubContextValue>('MenuSub');

interface MenuRadioGroupContextValue {
  value: string;
  onValueChange: (value: string) => void;
}

const [MenuRadioProvider, useMenuRadioContext] =
  createPrimitiveContext<MenuRadioGroupContextValue>('MenuRadioGroup');

export interface MenuProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  dir?: 'ltr' | 'rtl';
  children: ReactNode;
}

export function Menu({ open, defaultOpen = false, onOpenChange, dir, children }: MenuProps) {
  const config = useTesseraConfig();
  const resolvedDir = dir ?? config.dir;
  const [isOpen, setIsOpen] = useControllableState({
    prop: open,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });
  const contentId = useId();
  const triggerRef = useRef<HTMLElement | null>(null);

  const ctx = useMemo<MenuContextValue>(
    () => ({
      open: isOpen,
      onOpenChange: setIsOpen,
      contentId,
      triggerRef,
      dir: resolvedDir,
    }),
    [isOpen, setIsOpen, contentId, resolvedDir],
  );

  return <MenuProvider value={ctx}>{children}</MenuProvider>;
}

export interface MenuTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function MenuTrigger({
  asChild = false,
  disabled = false,
  onClick,
  onKeyDown,
  children,
  ref,
  ...rest
}: MenuTriggerProps) {
  const ctx = useMenuContext('MenuTrigger');

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented && !disabled) {
      ctx.onOpenChange(!ctx.open);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;
    if (event.key === KEYS.ArrowDown || event.key === KEYS.ArrowUp || isActivationKey(event.key)) {
      event.preventDefault();
      ctx.onOpenChange(true);
    }
  };

  const shared = {
    type: 'button' as const,
    disabled,
    'aria-haspopup': 'menu' as const,
    'aria-expanded': ctx.open,
    'aria-controls': ctx.contentId,
    'data-state': ctx.open ? 'open' : 'closed',
    'data-disabled': disabled ? '' : undefined,
    onClick: handleClick,
    onKeyDown: handleKeyDown,
    ...rest,
  };

  if (asChild) {
    return (
      <Slot ref={composeRefs(ref as Ref<HTMLElement>, ctx.triggerRef)} {...shared}>
        {children}
      </Slot>
    );
  }

  return (
    <button ref={composeRefs(ref, ctx.triggerRef as Ref<HTMLButtonElement>)} {...shared}>
      {children}
    </button>
  );
}

export function MenuPortal({ children, container }: PortalProps) {
  const ctx = useMenuContext('MenuPortal');
  return (
    <Presence present={ctx.open}>
      {() => <Portal container={container}>{children}</Portal>}
    </Presence>
  );
}

export interface MenuContentProps extends HTMLAttributes<HTMLDivElement> {
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  loop?: boolean;
  ref?: Ref<HTMLDivElement>;
}

function useMenuContentEngine(
  isOpen: boolean,
  onClose: () => void,
  loop: boolean,
  closeSubmenu?: () => void,
) {
  const itemsRef = useRef<Map<HTMLElement, { text: string; disabled: boolean }>>(new Map());
  const typeahead = useTypeahead(500);

  const getOrderedEnabled = useCallback(() => {
    return Array.from(itemsRef.current.entries())
      .filter(([, meta]) => !meta.disabled)
      .map(([node, meta]) => ({ node, text: meta.text }))
      .sort((a, b) => {
        if (a.node === b.node) return 0;
        const pos = a.node.compareDocumentPosition(b.node);
        return pos & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });
  }, []);

  const registerItem = useCallback((node: HTMLElement, text: string, disabled: boolean) => {
    itemsRef.current.set(node, { text, disabled });
    return () => {
      itemsRef.current.delete(node);
    };
  }, []);

  const moveFocus = useCallback(
    (from: HTMLElement, direction: -1 | 1 | 'home' | 'end') => {
      const ordered = getOrderedEnabled();
      if (ordered.length === 0) return;

      let targetIndex: number;
      if (direction === 'home') targetIndex = 0;
      else if (direction === 'end') targetIndex = ordered.length - 1;
      else {
        const idx = ordered.findIndex((item) => item.node === from);
        const base = idx === -1 ? (direction === 1 ? -1 : 0) : idx;
        targetIndex = wrapIndex(base + direction, ordered.length, loop);
      }
      ordered[targetIndex]?.node.focus();
    },
    [getOrderedEnabled, loop],
  );

  const focusByTypeahead = useCallback(
    (char: string, current: HTMLElement | null) => {
      const ordered = getOrderedEnabled();
      if (ordered.length === 0) return;
      const query = typeahead.pushCharacter(char);
      const currentIdx = current ? ordered.findIndex((item) => item.node === current) : -1;
      const matchIdx = findTypeaheadMatch(ordered, query, (item) => item.text, currentIdx);
      if (matchIdx !== -1) {
        ordered[matchIdx]?.node.focus();
      }
    },
    [getOrderedEnabled, typeahead],
  );

  useEffect(() => {
    if (!isOpen) return;
    const raf = window.requestAnimationFrame(() => {
      const first = getOrderedEnabled()[0];
      first?.node.focus();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isOpen, getOrderedEnabled]);

  return useMemo<MenuItemsRegistryValue>(
    () => ({
      registerItem,
      moveFocus,
      focusByTypeahead,
      closeMenu: onClose,
      closeSubmenu,
    }),
    [registerItem, moveFocus, focusByTypeahead, onClose, closeSubmenu],
  );
}

export function MenuContent({
  side = 'bottom',
  align = 'start',
  sideOffset = 6,
  loop = true,
  style,
  onKeyDown,
  children,
  ref,
  ...rest
}: MenuContentProps) {
  const ctx = useMenuContext('MenuContent');
  const floatingRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ x: number; y: number; placement: Placement }>({
    x: 0,
    y: 0,
    placement: align === 'center' ? side : (`${side}-${align}` as Placement),
  });

  const handleClose = useCallback(() => {
    ctx.onOpenChange(false);
  }, [ctx]);

  const registry = useMenuContentEngine(ctx.open, handleClose, loop);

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
    return () => {
      active = false;
    };
  }, [ctx.open, ctx.triggerRef, side, align, sideOffset]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const current = document.activeElement as HTMLElement | null;

    if (event.key === KEYS.ArrowDown) {
      event.preventDefault();
      if (current) registry.moveFocus(current, 1);
    } else if (event.key === KEYS.ArrowUp) {
      event.preventDefault();
      if (current) registry.moveFocus(current, -1);
    } else if (event.key === KEYS.Home) {
      event.preventDefault();
      if (current) registry.moveFocus(current, 'home');
    } else if (event.key === KEYS.End) {
      event.preventDefault();
      if (current) registry.moveFocus(current, 'end');
    } else if (event.key === KEYS.Tab) {
      ctx.onOpenChange(false);
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      registry.focusByTypeahead(event.key, current);
    }
  };

  return (
    <MenuRegistryProvider value={registry}>
      <Presence present={ctx.open}>
        {({ ref: presenceRef, dataState }) => (
          <DismissableLayer onDismiss={handleClose} ignoredRefs={[ctx.triggerRef]}>
            <FocusScope trapped={false} restoreFocus finalFocusRef={ctx.triggerRef}>
              <div
                ref={composeRefs(ref, floatingRef, presenceRef as Ref<HTMLDivElement>)}
                id={ctx.contentId}
                role="menu"
                dir={ctx.dir}
                aria-orientation="vertical"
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
    </MenuRegistryProvider>
  );
}

export interface MenuItemProps extends HTMLAttributes<HTMLDivElement> {
  disabled?: boolean;
  textValue?: string;
  closeOnSelect?: boolean;
  onSelect?: () => void;
  ref?: Ref<HTMLDivElement>;
}

export function MenuItem({
  disabled = false,
  textValue,
  closeOnSelect = true,
  onSelect,
  onClick,
  onKeyDown,
  children,
  ref,
  ...rest
}: MenuItemProps) {
  const registry = useMenuRegistry('MenuItem');
  const itemRef = useRef<HTMLDivElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    const node = itemRef.current;
    if (!node) return;
    const text = textValue ?? node.textContent ?? '';
    return registry.registerItem(node, text, disabled);
  }, [registry, textValue, disabled, children]);

  const triggerSelect = () => {
    if (disabled) return;
    onSelect?.();
    if (closeOnSelect) {
      registry.closeMenu();
    }
  };

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) {
      triggerSelect();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (!event.defaultPrevented && isActivationKey(event.key)) {
      event.preventDefault();
      triggerSelect();
    }
  };

  return (
    <div
      ref={composeRefs(ref, itemRef)}
      role="menuitem"
      tabIndex={disabled ? undefined : -1}
      aria-disabled={disabled || undefined}
      data-disabled={disabled ? '' : undefined}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface MenuCheckboxItemProps extends Omit<MenuItemProps, 'onSelect'> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export function MenuCheckboxItem({
  checked = false,
  onCheckedChange,
  closeOnSelect = true,
  disabled = false,
  textValue,
  onClick,
  onKeyDown,
  children,
  ref,
  ...rest
}: MenuCheckboxItemProps) {
  const registry = useMenuRegistry('MenuCheckboxItem');
  const itemRef = useRef<HTMLDivElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    const node = itemRef.current;
    if (!node) return;
    return registry.registerItem(node, textValue ?? node.textContent ?? '', disabled);
  }, [registry, textValue, disabled, children]);

  const toggle = () => {
    if (disabled) return;
    onCheckedChange?.(!checked);
    if (closeOnSelect) registry.closeMenu();
  };

  return (
    <div
      ref={composeRefs(ref, itemRef)}
      role="menuitemcheckbox"
      aria-checked={checked}
      tabIndex={disabled ? undefined : -1}
      aria-disabled={disabled || undefined}
      data-state={checked ? 'checked' : 'unchecked'}
      data-disabled={disabled ? '' : undefined}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) toggle();
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (!e.defaultPrevented && isActivationKey(e.key)) {
          e.preventDefault();
          toggle();
        }
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface MenuRadioGroupProps extends HTMLAttributes<HTMLDivElement> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  ref?: Ref<HTMLDivElement>;
}

export function MenuRadioGroup({
  value,
  defaultValue = '',
  onValueChange,
  children,
  ref,
  ...rest
}: MenuRadioGroupProps) {
  const [selected, setSelected] = useControllableState({
    prop: value,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const ctx = useMemo(
    () => ({ value: selected, onValueChange: setSelected }),
    [selected, setSelected],
  );

  return (
    <MenuRadioProvider value={ctx}>
      <div ref={ref} role="group" {...rest}>
        {children}
      </div>
    </MenuRadioProvider>
  );
}

export interface MenuRadioItemProps extends Omit<MenuItemProps, 'onSelect'> {
  value: string;
}

export function MenuRadioItem({
  value,
  disabled = false,
  closeOnSelect = true,
  textValue,
  onClick,
  onKeyDown,
  children,
  ref,
  ...rest
}: MenuRadioItemProps) {
  const registry = useMenuRegistry('MenuRadioItem');
  const radio = useMenuRadioContext('MenuRadioItem');
  const itemRef = useRef<HTMLDivElement | null>(null);
  const checked = radio.value === value;

  useIsomorphicLayoutEffect(() => {
    const node = itemRef.current;
    if (!node) return;
    return registry.registerItem(node, textValue ?? node.textContent ?? '', disabled);
  }, [registry, textValue, disabled, children]);

  const select = () => {
    if (disabled) return;
    radio.onValueChange(value);
    if (closeOnSelect) registry.closeMenu();
  };

  return (
    <div
      ref={composeRefs(ref, itemRef)}
      role="menuitemradio"
      aria-checked={checked}
      tabIndex={disabled ? undefined : -1}
      aria-disabled={disabled || undefined}
      data-state={checked ? 'checked' : 'unchecked'}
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
  );
}

export function MenuGroup({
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

export function MenuLabel({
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

export function MenuSeparator({
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return <div ref={ref} role="separator" aria-orientation="horizontal" {...rest} />;
}

export interface MenuSubProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}

export function MenuSub({ open, defaultOpen = false, onOpenChange, children }: MenuSubProps) {
  const [isOpen, setIsOpen] = useControllableState({
    prop: open,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });
  const subTriggerRef = useRef<HTMLElement | null>(null);
  const subContentId = useId();

  const ctx = useMemo<MenuSubContextValue>(
    () => ({
      open: isOpen,
      onOpenChange: setIsOpen,
      subTriggerRef,
      subContentId,
    }),
    [isOpen, setIsOpen, subContentId],
  );

  return <MenuSubProvider value={ctx}>{children}</MenuSubProvider>;
}

export interface MenuSubTriggerProps extends HTMLAttributes<HTMLDivElement> {
  disabled?: boolean;
  textValue?: string;
  ref?: Ref<HTMLDivElement>;
}

export function MenuSubTrigger({
  disabled = false,
  textValue,
  onClick,
  onKeyDown,
  children,
  ref,
  ...rest
}: MenuSubTriggerProps) {
  const menu = useMenuContext('MenuSubTrigger');
  const registry = useMenuRegistry('MenuSubTrigger');
  const sub = useMenuSubContext('MenuSubTrigger');
  const triggerRef = useRef<HTMLDivElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    const node = triggerRef.current;
    if (!node) return;
    return registry.registerItem(node, textValue ?? node.textContent ?? '', disabled);
  }, [registry, textValue, disabled, children]);

  const openKey = menu.dir === 'rtl' ? KEYS.ArrowLeft : KEYS.ArrowRight;

  return (
    <div
      ref={composeRefs(ref, triggerRef, sub.subTriggerRef as Ref<HTMLDivElement>)}
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={sub.open}
      aria-controls={sub.subContentId}
      tabIndex={disabled ? undefined : -1}
      aria-disabled={disabled || undefined}
      data-state={sub.open ? 'open' : 'closed'}
      data-disabled={disabled ? '' : undefined}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && !disabled) {
          sub.onOpenChange(!sub.open);
        }
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (!e.defaultPrevented && !disabled && (e.key === openKey || isActivationKey(e.key))) {
          e.preventDefault();
          sub.onOpenChange(true);
        }
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface MenuSubContentProps extends HTMLAttributes<HTMLDivElement> {
  sideOffset?: number;
  loop?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export function MenuSubContent({
  sideOffset = 4,
  loop = true,
  style,
  onKeyDown,
  children,
  ref,
  ...rest
}: MenuSubContentProps) {
  const rootMenu = useMenuContext('MenuSubContent');
  const sub = useMenuSubContext('MenuSubContent');
  const floatingRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const closeSub = useCallback(() => {
    sub.onOpenChange(false);
    sub.subTriggerRef.current?.focus();
  }, [sub]);

  const closeRoot = useCallback(() => {
    sub.onOpenChange(false);
    rootMenu.onOpenChange(false);
  }, [sub, rootMenu]);

  const registry = useMenuContentEngine(sub.open, closeRoot, loop, closeSub);
  const closeKey = rootMenu.dir === 'rtl' ? KEYS.ArrowRight : KEYS.ArrowLeft;

  useEffect(() => {
    if (!sub.open) return;
    const reference = sub.subTriggerRef.current;
    const floating = floatingRef.current;
    if (!reference || !floating) return;
    let active = true;
    const side = rootMenu.dir === 'rtl' ? 'left-start' : 'right-start';
    void computeFloatingPosition(reference, floating, { placement: side, sideOffset }).then(
      (pos) => {
        if (active) setCoords({ x: pos.x, y: pos.y });
      },
    );
    return () => {
      active = false;
    };
  }, [sub.open, sub.subTriggerRef, rootMenu.dir, sideOffset]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const current = document.activeElement as HTMLElement | null;

    if (event.key === closeKey) {
      event.preventDefault();
      event.stopPropagation();
      closeSub();
    } else if (event.key === KEYS.ArrowDown) {
      event.preventDefault();
      if (current) registry.moveFocus(current, 1);
    } else if (event.key === KEYS.ArrowUp) {
      event.preventDefault();
      if (current) registry.moveFocus(current, -1);
    } else if (event.key === KEYS.Home) {
      event.preventDefault();
      if (current) registry.moveFocus(current, 'home');
    } else if (event.key === KEYS.End) {
      event.preventDefault();
      if (current) registry.moveFocus(current, 'end');
    }
  };

  return (
    <MenuRegistryProvider value={registry}>
      <Presence present={sub.open}>
        {({ ref: presenceRef, dataState }) => (
          <DismissableLayer onDismiss={closeSub} ignoredRefs={[sub.subTriggerRef]}>
            <div
              ref={composeRefs(ref, floatingRef, presenceRef as Ref<HTMLDivElement>)}
              id={sub.subContentId}
              role="menu"
              data-state={dataState}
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
          </DismissableLayer>
        )}
      </Presence>
    </MenuRegistryProvider>
  );
}

export const Dropdown = Menu;
export const DropdownTrigger = MenuTrigger;
export const DropdownPortal = MenuPortal;
export const DropdownContent = MenuContent;
export const DropdownItem = MenuItem;
export const DropdownCheckboxItem = MenuCheckboxItem;
export const DropdownRadioGroup = MenuRadioGroup;
export const DropdownRadioItem = MenuRadioItem;
export const DropdownGroup = MenuGroup;
export const DropdownLabel = MenuLabel;
export const DropdownSeparator = MenuSeparator;
export const DropdownSub = MenuSub;
export const DropdownSubTrigger = MenuSubTrigger;
export const DropdownSubContent = MenuSubContent;
