'use client';

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { useControllableState } from '@tessera-ui/hooks';
import { CloseIcon, MenuIcon, PanelLeftIcon } from '@tessera-ui/icons';
import { Slot } from '@tessera-ui/primitives';
import { cx } from '@tessera-ui/utils';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '../overlays/Drawer.tsx';

interface SidebarContextValue {
  collapsed: boolean;
  setCollapsed: (next: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (next: boolean) => void;
}

const SidebarContext = createContext<SidebarContextValue>({
  collapsed: false,
  setCollapsed: () => {},
  mobileOpen: false,
  setMobileOpen: () => {},
});

export function useSidebar() {
  return useContext(SidebarContext);
}

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  mobileTitle?: string;
  mobileTriggerLabel?: string;
  showMobileTrigger?: boolean;
  ref?: Ref<HTMLElement>;
}

export function Sidebar({
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  mobileTitle = 'Navigation',
  mobileTriggerLabel = 'Open sidebar',
  showMobileTrigger = true,
  className,
  children,
  'aria-label': ariaLabel = 'Sidebar navigation',
  ref,
  ...rest
}: SidebarProps) {
  const [collapsed, setCollapsed] = useControllableState({
    prop: collapsedProp,
    defaultProp: defaultCollapsed,
    onChange: onCollapsedChange,
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  const ctx = useMemo(
    () => ({
      collapsed,
      setCollapsed,
      mobileOpen,
      setMobileOpen,
    }),
    [collapsed, setCollapsed, mobileOpen],
  );

  return (
    <SidebarContext.Provider value={ctx}>
      {showMobileTrigger && (
        <div className="ts-sidebar-mobile-bar">
          <button
            type="button"
            className="ts-button ts-button--outline ts-button--sm"
            aria-label={mobileTriggerLabel}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <MenuIcon size={15} />
            <span>{mobileTitle}</span>
          </button>
        </div>
      )}

      <aside
        ref={ref}
        aria-label={ariaLabel}
        data-collapsed={collapsed ? 'true' : 'false'}
        className={cx('ts-sidebar', collapsed && 'ts-sidebar--collapsed', className)}
        {...rest}
      >
        {children}
      </aside>

      <Drawer open={mobileOpen} onOpenChange={setMobileOpen}>
        <DrawerContent side="left" aria-label={mobileTitle}>
          <DrawerHeader className="ts-mobile-nav-header">
            <DrawerTitle>{mobileTitle}</DrawerTitle>
            <button
              type="button"
              aria-label="Close sidebar"
              className="ts-button ts-button--ghost ts-button--sm"
              onClick={() => setMobileOpen(false)}
            >
              <CloseIcon size={16} />
            </button>
          </DrawerHeader>
          <div className="ts-sidebar-drawer-body">{children}</div>
        </DrawerContent>
      </Drawer>
    </SidebarContext.Provider>
  );
}

export function SidebarHeader({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return <div ref={ref} className={cx('ts-sidebar-header', className)} {...rest} />;
}

export function SidebarContent({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return <div ref={ref} className={cx('ts-sidebar-content', className)} {...rest} />;
}

export function SidebarGroup({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return <div ref={ref} role="group" className={cx('ts-sidebar-group', className)} {...rest} />;
}

export function SidebarGroupLabel({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  const { collapsed } = useSidebar();
  return (
    <div
      ref={ref}
      aria-hidden={collapsed || undefined}
      className={cx(
        'ts-sidebar-group-label',
        collapsed && 'ts-sidebar-group-label--hidden',
        className,
      )}
      {...rest}
    />
  );
}

export interface SidebarItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  icon?: ReactNode;
  badge?: ReactNode;
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function SidebarItem({
  active = false,
  icon,
  badge,
  asChild = false,
  className,
  children,
  onClick,
  ref,
  ...rest
}: SidebarItemProps) {
  const { collapsed, setMobileOpen } = useSidebar();
  const classes = cx(
    'ts-sidebar-item',
    active && 'ts-sidebar-item--active',
    collapsed && 'ts-sidebar-item--collapsed',
    className,
  );

  if (asChild) {
    return (
      <Slot
        ref={ref as Ref<HTMLElement>}
        aria-current={active ? 'page' : undefined}
        className={classes}
        {...rest}
      >
        {children}
      </Slot>
    );
  }

  return (
    <button
      ref={ref}
      type="button"
      aria-current={active ? 'page' : undefined}
      className={classes}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) {
          setMobileOpen(false);
        }
      }}
      {...rest}
    >
      {icon && (
        <span className="ts-sidebar-item-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {!collapsed && <span className="ts-sidebar-item-label">{children}</span>}
      {!collapsed && badge && <span className="ts-sidebar-item-badge">{badge}</span>}
    </button>
  );
}

export function SidebarFooter({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return <div ref={ref} className={cx('ts-sidebar-footer', className)} {...rest} />;
}

export function SidebarToggle({
  className,
  label = 'Toggle sidebar',
  ref,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label?: string; ref?: Ref<HTMLButtonElement> }) {
  const { collapsed, setCollapsed } = useSidebar();
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-expanded={!collapsed}
      className={cx(
        'ts-icon-button ts-icon-button--ghost ts-icon-button--sm ts-icon-button--square',
        className,
      )}
      onClick={() => setCollapsed(!collapsed)}
      {...rest}
    >
      <PanelLeftIcon size={16} />
    </button>
  );
}
