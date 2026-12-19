'use client';

import {
  useState,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { CloseIcon, MenuIcon } from '@tessera-ui/icons';
import { Slot } from '@tessera-ui/primitives';
import { cx } from '@tessera-ui/utils';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '../overlays/Drawer.tsx';

export type NavbarVariant = 'bordered' | 'glass' | 'elevated';

export interface NavbarProps extends HTMLAttributes<HTMLElement> {
  variant?: NavbarVariant;
  sticky?: boolean;
  mobileTitle?: string;
  mobileDrawerContent?: ReactNode;
  ref?: Ref<HTMLElement>;
}

export function Navbar({
  variant = 'bordered',
  sticky = true,
  mobileTitle = 'Menu',
  mobileDrawerContent,
  className,
  children,
  ref,
  ...rest
}: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <header
      ref={ref}
      className={cx('ts-navbar', `ts-navbar--${variant}`, sticky && 'ts-navbar--sticky', className)}
      {...rest}
    >
      <div className="ts-navbar-inner">
        {children}
        {mobileDrawerContent && (
          <div className="ts-navbar-mobile-trigger">
            <button
              type="button"
              aria-label={`Open ${mobileTitle}`}
              aria-expanded={drawerOpen}
              className="ts-icon-button ts-icon-button--outline ts-icon-button--sm ts-icon-button--square"
              onClick={() => setDrawerOpen(true)}
            >
              <MenuIcon size={16} />
            </button>
          </div>
        )}
      </div>

      {mobileDrawerContent && (
        <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
          <DrawerContent side="right" aria-label={mobileTitle}>
            <DrawerHeader className="ts-mobile-nav-header">
              <DrawerTitle>{mobileTitle}</DrawerTitle>
              <button
                type="button"
                aria-label={`Close ${mobileTitle}`}
                className="ts-icon-button ts-icon-button--ghost ts-icon-button--sm ts-icon-button--square"
                onClick={() => setDrawerOpen(false)}
              >
                <CloseIcon size={16} />
              </button>
            </DrawerHeader>
            <div className="ts-navbar-mobile-body" onClick={() => setDrawerOpen(false)}>
              {mobileDrawerContent}
            </div>
          </DrawerContent>
        </Drawer>
      )}
    </header>
  );
}

export function NavbarBrand({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return <div ref={ref} className={cx('ts-navbar-brand', className)} {...rest} />;
}

export function NavbarLinks({
  className,
  'aria-label': ariaLabel = 'Primary navigation',
  ref,
  ...rest
}: HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> }) {
  return (
    <nav ref={ref} aria-label={ariaLabel} className={cx('ts-navbar-links', className)} {...rest} />
  );
}

export interface NavbarLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  active?: boolean;
  asChild?: boolean;
  ref?: Ref<HTMLAnchorElement>;
}

export function NavbarLink({
  active = false,
  asChild = false,
  className,
  ref,
  ...rest
}: NavbarLinkProps) {
  const classes = cx('ts-navbar-link', active && 'ts-navbar-link--active', className);
  if (asChild) {
    return (
      <Slot
        ref={ref as Ref<HTMLElement>}
        aria-current={active ? 'page' : undefined}
        className={classes}
        {...rest}
      />
    );
  }
  return <a ref={ref} aria-current={active ? 'page' : undefined} className={classes} {...rest} />;
}

export function NavbarActions({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return <div ref={ref} className={cx('ts-navbar-actions', className)} {...rest} />;
}
