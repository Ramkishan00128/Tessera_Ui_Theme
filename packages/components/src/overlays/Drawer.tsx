'use client';

import { type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { toMotionCssVars, useMotionConfig } from '@tessera-ui/motion';
import {
  Dialog as PrimitiveDialog,
  DialogClose as PrimitiveDialogClose,
  DialogContent as PrimitiveDialogContent,
  DialogDescription as PrimitiveDialogDescription,
  DialogOverlay as PrimitiveDialogOverlay,
  DialogPortal as PrimitiveDialogPortal,
  DialogTitle as PrimitiveDialogTitle,
  DialogTrigger as PrimitiveDialogTrigger,
  type DialogCloseProps,
  type DialogContentProps,
  type DialogProps,
  type DialogTriggerProps,
} from '@tessera-ui/primitives';
import { cx } from '@tessera-ui/utils';

export function Drawer(props: DialogProps) {
  return <PrimitiveDialog {...props} />;
}

export function DrawerTrigger(props: DialogTriggerProps) {
  return <PrimitiveDialogTrigger {...props} />;
}

export function DrawerClose(props: DialogCloseProps) {
  return <PrimitiveDialogClose {...props} />;
}

export interface DrawerContentProps extends DialogContentProps {
  side?: 'left' | 'right' | 'top' | 'bottom';
}

export function DrawerContent({
  side = 'right',
  className,
  style,
  children,
  ...rest
}: DrawerContentProps) {
  const ctx = useMotionConfig();
  const overlayResolved = ctx.resolvePreset('dialogOverlay');
  const drawerResolved = ctx.resolvePreset('drawerSlide');
  const isStatic = drawerResolved.disabled || drawerResolved.reducedMotion;

  return (
    <PrimitiveDialogPortal>
      <PrimitiveDialogOverlay
        data-motion-preset={isStatic ? undefined : 'dialogOverlay'}
        className="ts-dialog-overlay"
        style={isStatic ? undefined : toMotionCssVars(overlayResolved)}
      />
      <PrimitiveDialogContent
        data-side={side}
        data-motion-preset={isStatic ? undefined : 'drawerSlide'}
        className={cx('ts-drawer-content', `ts-drawer-content--${side}`, className)}
        style={{
          ...(isStatic ? undefined : toMotionCssVars(drawerResolved)),
          ...style,
        }}
        {...rest}
      >
        {children}
      </PrimitiveDialogContent>
    </PrimitiveDialogPortal>
  );
}

export function DrawerHeader({
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement>; children?: ReactNode }) {
  return (
    <div ref={ref} className={cx('ts-drawer-header', className)} {...rest}>
      {children}
    </div>
  );
}

export function DrawerFooter({
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement>; children?: ReactNode }) {
  return (
    <div ref={ref} className={cx('ts-drawer-footer', className)} {...rest}>
      {children}
    </div>
  );
}

export function DrawerTitle({
  className,
  ...rest
}: HTMLAttributes<HTMLHeadingElement> & { ref?: Ref<HTMLHeadingElement> }) {
  return <PrimitiveDialogTitle className={cx('ts-dialog-title', className)} {...rest} />;
}

export function DrawerDescription({
  className,
  ...rest
}: HTMLAttributes<HTMLParagraphElement> & { ref?: Ref<HTMLParagraphElement> }) {
  return (
    <PrimitiveDialogDescription className={cx('ts-dialog-description', className)} {...rest} />
  );
}
