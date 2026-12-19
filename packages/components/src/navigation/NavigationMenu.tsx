'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import { useControllableState, useId, useIsomorphicLayoutEffect } from '@tessera-ui/hooks';
import { CheckIcon, ChevronDownIcon, CloseIcon, MenuIcon } from '@tessera-ui/icons';
import { toMotionCssVars, useMotionConfig } from '@tessera-ui/motion';
import {
  DismissableLayer,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuPortal,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
  Slot,
  type MenuCheckboxItemProps,
  type MenuContentProps,
  type MenuItemProps,
  type MenuProps,
  type MenuRadioGroupProps,
  type MenuRadioItemProps,
  type MenuTriggerProps,
} from '@tessera-ui/primitives';
import { composeRefs, cx, isBrowser, KEYS } from '@tessera-ui/utils';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '../overlays/Drawer.tsx';

export interface MorphingMenuItem {
  id: string;
  label: string;
  description?: string;
}

export interface MorphingMenuProps extends Omit<HTMLAttributes<HTMLElement>, 'onSelect'> {
  items: MorphingMenuItem[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function MorphingMenu({
  items,
  activeId,
  onSelect,
  className,
  style,
  ...rest
}: MorphingMenuProps) {
  const ctx = useMotionConfig();
  const resolved = ctx.resolvePreset('tabIndicator');
  const isStatic = resolved.disabled || resolved.reducedMotion;
  const navRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const targetId = hoveredId ?? activeId;

  const syncTarget = useCallback((id: string) => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    if (!nav || !indicator) return;
    const el = nav.querySelector<HTMLElement>(`[data-morph-id="${id}"]`);
    if (!el) {
      indicator.style.opacity = '0';
      return;
    }
    indicator.style.opacity = '1';
    indicator.style.transform = `translate3d(${el.offsetLeft}px, ${el.offsetTop}px, 0)`;
    indicator.style.width = `${el.offsetWidth}px`;
    indicator.style.height = `${el.offsetHeight}px`;
  }, []);

  useIsomorphicLayoutEffect(() => {
    syncTarget(targetId);
  });

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || !isBrowser || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncTarget(targetId));
    ro.observe(nav);
    return () => ro.disconnect();
  }, [syncTarget, targetId]);

  const activeItem = items.find((item) => item.id === targetId);

  return (
    <div className={cx('ts-morph-menu-wrap', className)} style={style}>
      <nav
        ref={navRef}
        aria-label="Morphing navigation"
        className="ts-morph-menu"
        style={isStatic ? undefined : toMotionCssVars(resolved)}
        onMouseLeave={() => setHoveredId(null)}
        {...rest}
      >
        <span
          ref={indicatorRef}
          aria-hidden="true"
          className={cx('ts-morph-indicator', isStatic && 'ts-morph-indicator--static')}
        />
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              data-morph-id={item.id}
              aria-current={isActive ? 'page' : undefined}
              className={cx('ts-morph-item', isActive && 'ts-morph-item--active')}
              onMouseEnter={() => setHoveredId(item.id)}
              onFocus={() => setHoveredId(item.id)}
              onBlur={() => setHoveredId(null)}
              onClick={() => onSelect(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
      {activeItem?.description && (
        <div className="ts-morph-detail" aria-live="polite">
          {activeItem.description}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* NavigationMenu (Rich horizontal dropdown panel system)                     */
/* -------------------------------------------------------------------------- */

interface NavMenuContextValue {
  activeValue: string | null;
  setActiveValue: (value: string | null) => void;
  rootRef: RefObject<HTMLElement | null>;
}

const NavMenuContext = createContext<NavMenuContextValue | null>(null);

function useNavMenu(name: string) {
  const ctx = useContext(NavMenuContext);
  if (!ctx) throw new Error(`${name} must be rendered inside <NavigationMenu>`);
  return ctx;
}

interface NavMenuItemContextValue {
  value: string;
  open: boolean;
  contentId: string;
}

const NavMenuItemContext = createContext<NavMenuItemContextValue | null>(null);

function useNavMenuItem(name: string) {
  const ctx = useContext(NavMenuItemContext);
  if (!ctx) throw new Error(`${name} must be rendered inside <NavigationMenuItem>`);
  return ctx;
}

export interface NavigationMenuProps extends Omit<HTMLAttributes<HTMLElement>, 'defaultValue'> {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  ref?: Ref<HTMLElement>;
}

export function NavigationMenu({
  value,
  defaultValue = null,
  onValueChange,
  className,
  children,
  'aria-label': ariaLabel = 'Main navigation',
  ref,
  ...rest
}: NavigationMenuProps) {
  const [activeValue, setActiveValue] = useControllableState<string | null>({
    prop: value,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });
  const rootRef = useRef<HTMLElement | null>(null);

  const ctx = useMemo<NavMenuContextValue>(
    () => ({ activeValue, setActiveValue, rootRef }),
    [activeValue, setActiveValue],
  );

  return (
    <NavMenuContext.Provider value={ctx}>
      <nav
        ref={composeRefs(ref, rootRef)}
        aria-label={ariaLabel}
        className={cx('ts-nav-menu', className)}
        onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
          if (e.key === KEYS.Escape && activeValue !== null) {
            e.preventDefault();
            setActiveValue(null);
          }
        }}
        {...rest}
      >
        {children}
      </nav>
    </NavMenuContext.Provider>
  );
}

export function NavigationMenuList({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLUListElement> & { ref?: Ref<HTMLUListElement> }) {
  return <ul ref={ref} className={cx('ts-nav-menu-list', className)} {...rest} />;
}

export interface NavigationMenuItemProps extends HTMLAttributes<HTMLLIElement> {
  value?: string;
  ref?: Ref<HTMLLIElement>;
}

export function NavigationMenuItem({
  value,
  className,
  children,
  ref,
  ...rest
}: NavigationMenuItemProps) {
  const generatedId = useId();
  const itemValue = value ?? generatedId;
  const contentId = useId();
  const nav = useNavMenu('NavigationMenuItem');
  const open = nav.activeValue === itemValue;

  const ctx = useMemo<NavMenuItemContextValue>(
    () => ({ value: itemValue, open, contentId }),
    [itemValue, open, contentId],
  );

  return (
    <NavMenuItemContext.Provider value={ctx}>
      <li
        ref={ref}
        className={cx('ts-nav-menu-item', className)}
        onMouseLeave={() => {
          if (open) nav.setActiveValue(null);
        }}
        {...rest}
      >
        {children}
      </li>
    </NavMenuItemContext.Provider>
  );
}

export function NavigationMenuTrigger({
  className,
  onClick,
  onMouseEnter,
  children,
  ref,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> }) {
  const nav = useNavMenu('NavigationMenuTrigger');
  const item = useNavMenuItem('NavigationMenuTrigger');

  return (
    <button
      ref={ref}
      type="button"
      aria-expanded={item.open}
      aria-controls={item.contentId}
      data-state={item.open ? 'open' : 'closed'}
      className={cx('ts-nav-menu-trigger', item.open && 'ts-nav-menu-trigger--open', className)}
      onMouseEnter={(e) => {
        onMouseEnter?.(e);
        if (nav.activeValue !== null) {
          nav.setActiveValue(item.value);
        }
      }}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) {
          nav.setActiveValue(item.open ? null : item.value);
        }
      }}
      {...rest}
    >
      <span>{children}</span>
      <ChevronDownIcon size={14} className="ts-nav-menu-chevron" />
    </button>
  );
}

export function NavigationMenuContent({
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  const nav = useNavMenu('NavigationMenuContent');
  const item = useNavMenuItem('NavigationMenuContent');
  const motionCtx = useMotionConfig();
  const resolved = motionCtx.resolvePreset('popoverOrigin');
  const isStatic = resolved.disabled || resolved.reducedMotion;

  if (!item.open) return null;

  return (
    <DismissableLayer onDismiss={() => nav.setActiveValue(null)} ignoredRefs={[nav.rootRef]}>
      <div
        ref={ref}
        id={item.contentId}
        data-motion-preset={isStatic ? undefined : 'popoverOrigin'}
        className={cx('ts-nav-menu-content', className)}
        style={isStatic ? undefined : toMotionCssVars(resolved)}
        {...rest}
      >
        {children}
      </div>
    </DismissableLayer>
  );
}

export interface NavigationMenuLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  active?: boolean;
  asChild?: boolean;
  ref?: Ref<HTMLAnchorElement>;
}

export function NavigationMenuLink({
  active = false,
  asChild = false,
  className,
  onClick,
  ref,
  ...rest
}: NavigationMenuLinkProps) {
  const nav = useContext(NavMenuContext);
  const classes = cx('ts-nav-menu-link', active && 'ts-nav-menu-link--active', className);
  if (asChild) {
    return (
      <Slot
        ref={ref as Ref<HTMLElement>}
        aria-current={active ? 'page' : undefined}
        className={classes}
        onClick={(e: MouseEvent<HTMLAnchorElement>) => {
          onClick?.(e);
          if (!e.defaultPrevented) nav?.setActiveValue(null);
        }}
        {...rest}
      />
    );
  }
  return (
    <a
      ref={ref}
      aria-current={active ? 'page' : undefined}
      className={classes}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) nav?.setActiveValue(null);
      }}
      {...rest}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* DropdownMenu                                                               */
/* -------------------------------------------------------------------------- */

export function DropdownMenu(props: MenuProps) {
  return <Menu {...props} />;
}

export function DropdownMenuTrigger({ className, ...rest }: MenuTriggerProps) {
  return <MenuTrigger className={cx('ts-dropdown-trigger', className)} {...rest} />;
}

export function DropdownMenuContent({ className, style, ...rest }: MenuContentProps) {
  const ctx = useMotionConfig();
  const resolved = ctx.resolvePreset('popoverOrigin');
  const isStatic = resolved.disabled || resolved.reducedMotion;

  return (
    <MenuPortal>
      <MenuContent
        data-motion-preset={isStatic ? undefined : 'popoverOrigin'}
        className={cx('ts-dropdown-content', className)}
        style={{
          ...(isStatic ? undefined : toMotionCssVars(resolved)),
          ...style,
        }}
        {...rest}
      />
    </MenuPortal>
  );
}

export function DropdownMenuItem({ className, ...rest }: MenuItemProps) {
  return <MenuItem className={cx('ts-dropdown-item', className)} {...rest} />;
}

export function DropdownMenuCheckboxItem({
  checked,
  className,
  children,
  ...rest
}: MenuCheckboxItemProps) {
  return (
    <MenuCheckboxItem
      checked={checked}
      className={cx('ts-dropdown-item ts-dropdown-item--checkable', className)}
      {...rest}
    >
      <span className="ts-dropdown-item-indicator" aria-hidden="true">
        {checked ? <CheckIcon size={14} /> : null}
      </span>
      <span className="ts-dropdown-item-label">{children}</span>
    </MenuCheckboxItem>
  );
}

export function DropdownMenuRadioGroup(props: MenuRadioGroupProps) {
  return <MenuRadioGroup {...props} />;
}

export function DropdownMenuRadioItem({ className, children, ...rest }: MenuRadioItemProps) {
  return (
    <MenuRadioItem
      className={cx('ts-dropdown-item ts-dropdown-item--checkable', className)}
      {...rest}
    >
      <span className="ts-dropdown-item-indicator" aria-hidden="true">
        <span className="ts-dropdown-radio-dot" />
      </span>
      <span className="ts-dropdown-item-label">{children}</span>
    </MenuRadioItem>
  );
}

export function DropdownMenuLabel({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return <MenuLabel ref={ref} className={cx('ts-dropdown-label', className)} {...rest} />;
}

export function DropdownMenuSeparator({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return <MenuSeparator ref={ref} className={cx('ts-dropdown-separator', className)} {...rest} />;
}

export function DropdownMenuShortcut({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { ref?: Ref<HTMLSpanElement> }) {
  return <span ref={ref} className={cx('ts-menu-shortcut', className)} {...rest} />;
}

export interface MobileNavItem {
  id: string;
  label: string;
  onSelect?: () => void;
}

export interface MobileNavProps {
  items: MobileNavItem[];
  activeId?: string;
  title?: string;
  triggerLabel?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function MobileNav({
  items,
  activeId,
  title = 'Navigation',
  triggerLabel = 'Open navigation menu',
  open: controlledOpen,
  onOpenChange,
}: MobileNavProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;
  const { reducedMotion, enabled } = useMotionConfig();
  const isStatic = reducedMotion || !enabled;

  return (
    <>
      <button
        type="button"
        aria-label={triggerLabel}
        aria-expanded={open}
        className="ts-button ts-button--outline ts-button--sm"
        onClick={() => setOpen(true)}
      >
        <MenuIcon size={16} />
        <span>Menu</span>
      </button>

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent side="left" aria-label={title}>
          <DrawerHeader className="ts-mobile-nav-header">
            <DrawerTitle>{title}</DrawerTitle>
            <button
              type="button"
              aria-label="Close navigation menu"
              className="ts-button ts-button--ghost ts-button--sm"
              onClick={() => setOpen(false)}
            >
              <CloseIcon size={16} />
            </button>
          </DrawerHeader>
          <nav className="ts-mobile-nav-list" aria-label={title}>
            {items.map((item, idx) => {
              const active = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  className={cx('ts-mobile-nav-item', active && 'ts-mobile-nav-item--active')}
                  style={
                    isStatic
                      ? undefined
                      : {
                          animationDelay: `${idx * 45}ms`,
                        }
                  }
                  onClick={() => {
                    item.onSelect?.();
                    setOpen(false);
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </DrawerContent>
      </Drawer>
    </>
  );
}

export type { ReactNode };
