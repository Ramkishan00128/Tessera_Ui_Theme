import {
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type LiHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { ChevronRightIcon, MoreHorizontalIcon } from '@tessera-ui/icons';
import { Slot } from '@tessera-ui/primitives';
import { cx } from '@tessera-ui/utils';

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  separator?: ReactNode;
  ref?: Ref<HTMLElement>;
}

export function Breadcrumb({
  className,
  'aria-label': ariaLabel = 'Breadcrumb',
  ref,
  ...rest
}: BreadcrumbProps) {
  return (
    <nav ref={ref} aria-label={ariaLabel} className={cx('ts-breadcrumb', className)} {...rest} />
  );
}

export function BreadcrumbList({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLOListElement> & { ref?: Ref<HTMLOListElement> }) {
  return <ol ref={ref} className={cx('ts-breadcrumb-list', className)} {...rest} />;
}

export function BreadcrumbItem({
  className,
  ref,
  ...rest
}: LiHTMLAttributes<HTMLLIElement> & { ref?: Ref<HTMLLIElement> }) {
  return <li ref={ref} className={cx('ts-breadcrumb-item', className)} {...rest} />;
}

export interface BreadcrumbLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  asChild?: boolean;
  ref?: Ref<HTMLAnchorElement>;
}

export function BreadcrumbLink({ asChild = false, className, ref, ...rest }: BreadcrumbLinkProps) {
  const classes = cx('ts-breadcrumb-link', className);
  if (asChild) {
    return <Slot ref={ref as Ref<HTMLElement>} className={classes} {...rest} />;
  }
  return <a ref={ref} className={classes} {...rest} />;
}

export function BreadcrumbPage({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { ref?: Ref<HTMLSpanElement> }) {
  return (
    <span
      ref={ref}
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cx('ts-breadcrumb-page', className)}
      {...rest}
    />
  );
}

export function BreadcrumbSeparator({
  children,
  className,
  ref,
  ...rest
}: LiHTMLAttributes<HTMLLIElement> & { ref?: Ref<HTMLLIElement> }) {
  return (
    <li
      ref={ref}
      role="presentation"
      aria-hidden="true"
      className={cx('ts-breadcrumb-separator', className)}
      {...rest}
    >
      {children ?? <ChevronRightIcon size={14} />}
    </li>
  );
}

export function BreadcrumbEllipsis({
  className,
  label = 'More pages',
  ref,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { label?: string; ref?: Ref<HTMLSpanElement> }) {
  return (
    <span
      ref={ref}
      role="presentation"
      aria-label={label}
      className={cx('ts-breadcrumb-ellipsis', className)}
      {...rest}
    >
      <MoreHorizontalIcon size={14} />
    </span>
  );
}
