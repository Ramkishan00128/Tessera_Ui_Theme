'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import { useControllableState, useId, useIsomorphicLayoutEffect } from '@tessera-ui/hooks';
import { toMotionCssVars, useMotionConfig } from '@tessera-ui/motion';
import {
  DismissableLayer,
  FocusScope,
  Portal,
  Presence,
  computeFloatingPosition,
} from '@tessera-ui/primitives';
import { composeRefs, cx, isActivationKey, KEYS, wrapIndex } from '@tessera-ui/utils';

interface MenubarContextValue {
  activeMenu: string | null;
  setActiveMenu: (id: string | null) => void;
  registerTrigger: (id: string, node: HTMLButtonElement) => () => void;
  moveTriggerFocus: (currentId: string, dir: -1 | 1) => void;
}

const MenubarContext = createContext<MenubarContextValue | null>(null);

function useMenubarContext(name: string) {
  const ctx = useContext(MenubarContext);
  if (!ctx) throw new Error(`${name} must be rendered inside <Menubar>`);
  return ctx;
}

interface MenubarMenuContextValue {
  id: string;
  open: boolean;
  triggerRef: RefObject<HTMLButtonElement | null>;
  contentId: string;
}

const MenubarMenuContext = createContext<MenubarMenuContextValue | null>(null);

function useMenubarMenuContext(name: string) {
  const ctx = useContext(MenubarMenuContext);
  if (!ctx) throw new Error(`${name} must be rendered inside <MenubarMenu>`);
  return ctx;
}

export interface MenubarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  ref?: Ref<HTMLDivElement>;
}

export function Menubar({
  value,
  defaultValue = null,
  onValueChange,
  className,
  children,
  ref,
  ...rest
}: MenubarProps) {
  const [activeMenu, setActiveMenu] = useControllableState<string | null>({
    prop: value,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const triggersRef = useRef<Array<{ id: string; node: HTMLButtonElement }>>([]);

  const registerTrigger = useCallback((id: string, node: HTMLButtonElement) => {
    triggersRef.current = [...triggersRef.current.filter((entry) => entry.id !== id), { id, node }];
    return () => {
      triggersRef.current = triggersRef.current.filter((entry) => entry.id !== id);
    };
  }, []);

  const moveTriggerFocus = useCallback(
    (currentId: string, dir: -1 | 1) => {
      const list = triggersRef.current;
      if (list.length === 0) return;
      const idx = list.findIndex((item) => item.id === currentId);
      const next = list[wrapIndex((idx === -1 ? 0 : idx) + dir, list.length, true)];
      if (!next) return;
      next.node.focus();
      if (activeMenu !== null) {
        setActiveMenu(next.id);
      }
    },
    [activeMenu, setActiveMenu],
  );

  const ctx = useMemo<MenubarContextValue>(
    () => ({ activeMenu, setActiveMenu, registerTrigger, moveTriggerFocus }),
    [activeMenu, setActiveMenu, registerTrigger, moveTriggerFocus],
  );

  return (
    <MenubarContext.Provider value={ctx}>
      <div ref={ref} role="menubar" className={cx('ts-menubar', className)} {...rest}>
        {children}
      </div>
    </MenubarContext.Provider>
  );
}

export interface MenubarMenuProps {
  value?: string;
  children: ReactNode;
}

export function MenubarMenu({ value, children }: MenubarMenuProps) {
  const generatedId = useId();
  const id = value ?? generatedId;
  const contentId = useId();
  const menubar = useMenubarContext('MenubarMenu');
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const open = menubar.activeMenu === id;

  const ctx = useMemo<MenubarMenuContextValue>(
    () => ({ id, open, triggerRef, contentId }),
    [id, open, contentId],
  );

  return <MenubarMenuContext.Provider value={ctx}>{children}</MenubarMenuContext.Provider>;
}

export function MenubarTrigger({
  className,
  onClick,
  onMouseEnter,
  onKeyDown,
  ref,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> }) {
  const menubar = useMenubarContext('MenubarTrigger');
  const menu = useMenubarMenuContext('MenubarTrigger');
  const localRef = useRef<HTMLButtonElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    const node = localRef.current;
    if (!node) return;
    return menubar.registerTrigger(menu.id, node);
  }, [menubar, menu.id]);

  return (
    <button
      ref={composeRefs(ref, localRef, menu.triggerRef)}
      type="button"
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={menu.open}
      aria-controls={menu.contentId}
      data-state={menu.open ? 'open' : 'closed'}
      className={cx('ts-menubar-trigger', menu.open && 'ts-menubar-trigger--active', className)}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) {
          menubar.setActiveMenu(menu.open ? null : menu.id);
        }
      }}
      onMouseEnter={(e) => {
        onMouseEnter?.(e);
        if (menubar.activeMenu !== null && menubar.activeMenu !== menu.id) {
          menubar.setActiveMenu(menu.id);
        }
      }}
      onKeyDown={(e: KeyboardEvent<HTMLButtonElement>) => {
        onKeyDown?.(e);
        if (e.defaultPrevented) return;
        if (e.key === KEYS.ArrowRight) {
          e.preventDefault();
          menubar.moveTriggerFocus(menu.id, 1);
        } else if (e.key === KEYS.ArrowLeft) {
          e.preventDefault();
          menubar.moveTriggerFocus(menu.id, -1);
        } else if (e.key === KEYS.ArrowDown || isActivationKey(e.key)) {
          e.preventDefault();
          menubar.setActiveMenu(menu.id);
        } else if (e.key === KEYS.Escape && menu.open) {
          e.preventDefault();
          menubar.setActiveMenu(null);
        }
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

export function MenubarContent({
  className,
  style,
  onKeyDown,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  const menubar = useMenubarContext('MenubarContent');
  const menu = useMenubarMenuContext('MenubarContent');
  const floatingRef = useRef<HTMLDivElement | null>(null);
  const ctxMotion = useMotionConfig();
  const resolved = ctxMotion.resolvePreset('popoverOrigin');
  const isStatic = resolved.disabled || resolved.reducedMotion;
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  const close = useCallback(() => {
    menubar.setActiveMenu(null);
  }, [menubar]);

  useEffect(() => {
    if (!menu.open) return;
    const reference = menu.triggerRef.current;
    const floating = floatingRef.current;
    if (!reference || !floating) return;
    let active = true;
    void computeFloatingPosition(reference, floating, {
      placement: 'bottom-start',
      sideOffset: 6,
    }).then((pos) => {
      if (active) setCoords({ x: pos.x, y: pos.y });
    });
    const raf = window.requestAnimationFrame(() => {
      const first = floating.querySelector<HTMLElement>(
        '[role="menuitem"]:not([aria-disabled="true"])',
      );
      first?.focus();
    });
    return () => {
      active = false;
      window.cancelAnimationFrame(raf);
    };
  }, [menu.open, menu.triggerRef]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const panel = floatingRef.current;
    if (!panel) return;
    const items = Array.from(
      panel.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])'),
    );
    const currentIdx = items.findIndex((el) => el === document.activeElement);

    if (event.key === KEYS.ArrowDown) {
      event.preventDefault();
      items[wrapIndex(currentIdx + 1, items.length, true)]?.focus();
    } else if (event.key === KEYS.ArrowUp) {
      event.preventDefault();
      items[wrapIndex((currentIdx === -1 ? 0 : currentIdx) - 1, items.length, true)]?.focus();
    } else if (event.key === KEYS.ArrowRight) {
      event.preventDefault();
      menubar.moveTriggerFocus(menu.id, 1);
    } else if (event.key === KEYS.ArrowLeft) {
      event.preventDefault();
      menubar.moveTriggerFocus(menu.id, -1);
    } else if (event.key === KEYS.Home) {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === KEYS.End) {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === KEYS.Escape) {
      event.preventDefault();
      close();
      menu.triggerRef.current?.focus();
    }
  };

  return (
    <Presence present={menu.open}>
      {({ ref: presenceRef, dataState }) => (
        <Portal>
          <DismissableLayer onDismiss={close} ignoredRefs={[menu.triggerRef]}>
            <FocusScope trapped={false} restoreFocus finalFocusRef={menu.triggerRef}>
              <div
                ref={composeRefs(ref, floatingRef, presenceRef as Ref<HTMLDivElement>)}
                id={menu.contentId}
                role="menu"
                data-state={dataState}
                data-motion-preset={isStatic ? undefined : 'popoverOrigin'}
                tabIndex={-1}
                className={cx('ts-dropdown-content ts-menubar-content', className)}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  transform: `translate3d(${Math.round(coords.x)}px, ${Math.round(coords.y)}px, 0)`,
                  ...(isStatic ? undefined : toMotionCssVars(resolved)),
                  ...style,
                }}
                onKeyDown={handleKeyDown}
                {...rest}
              >
                {children}
              </div>
            </FocusScope>
          </DismissableLayer>
        </Portal>
      )}
    </Presence>
  );
}

export interface MenubarItemProps extends HTMLAttributes<HTMLDivElement> {
  disabled?: boolean;
  onSelect?: () => void;
  ref?: Ref<HTMLDivElement>;
}

export function MenubarItem({
  disabled = false,
  onSelect,
  onClick,
  onKeyDown,
  className,
  children,
  ref,
  ...rest
}: MenubarItemProps) {
  const menubar = useMenubarContext('MenubarItem');

  const activate = () => {
    if (disabled) return;
    onSelect?.();
    menubar.setActiveMenu(null);
  };

  return (
    <div
      ref={ref}
      role="menuitem"
      tabIndex={disabled ? undefined : -1}
      aria-disabled={disabled || undefined}
      data-disabled={disabled ? '' : undefined}
      className={cx('ts-dropdown-item', disabled && 'ts-dropdown-item--disabled', className)}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) activate();
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (!e.defaultPrevented && isActivationKey(e.key)) {
          e.preventDefault();
          activate();
        }
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export function MenubarSeparator({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      role="separator"
      aria-orientation="horizontal"
      className={cx('ts-dropdown-separator', className)}
      {...rest}
    />
  );
}

export function MenubarShortcut({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { ref?: Ref<HTMLSpanElement> }) {
  return <span ref={ref} className={cx('ts-menu-shortcut', className)} {...rest} />;
}
