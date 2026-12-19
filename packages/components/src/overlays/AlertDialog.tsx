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
import { Button, type ButtonProps } from '../actions/Button.tsx';

export function AlertDialog(props: DialogProps) {
  return <PrimitiveDialog {...props} />;
}

export function AlertDialogTrigger(props: DialogTriggerProps) {
  return <PrimitiveDialogTrigger {...props} />;
}

export function AlertDialogContent({
  className,
  style,
  children,
  onInteractOutside,
  ...rest
}: DialogContentProps) {
  const ctx = useMotionConfig();
  const overlayResolved = ctx.resolvePreset('dialogOverlay');
  const contentResolved = ctx.resolvePreset('dialogContent');
  const isStatic = contentResolved.disabled || contentResolved.reducedMotion;

  return (
    <PrimitiveDialogPortal>
      <PrimitiveDialogOverlay
        data-motion-preset={isStatic ? undefined : 'dialogOverlay'}
        className="ts-dialog-overlay"
        style={isStatic ? undefined : toMotionCssVars(overlayResolved)}
      />
      <div className="ts-dialog-positioner">
        <PrimitiveDialogContent
          role="alertdialog"
          data-motion-preset={isStatic ? undefined : 'dialogContent'}
          className={cx('ts-dialog-content ts-alert-dialog-content', className)}
          style={{
            ...(isStatic ? undefined : toMotionCssVars(contentResolved)),
            ...style,
          }}
          onInteractOutside={(e) => {
            e.preventDefault();
            onInteractOutside?.(e);
          }}
          {...rest}
        >
          {children}
        </PrimitiveDialogContent>
      </div>
    </PrimitiveDialogPortal>
  );
}

export function AlertDialogHeader({
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement>; children?: ReactNode }) {
  return (
    <div ref={ref} className={cx('ts-dialog-header', className)} {...rest}>
      {children}
    </div>
  );
}

export function AlertDialogFooter({
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement>; children?: ReactNode }) {
  return (
    <div ref={ref} className={cx('ts-dialog-footer', className)} {...rest}>
      {children}
    </div>
  );
}

export function AlertDialogTitle({
  className,
  ...rest
}: HTMLAttributes<HTMLHeadingElement> & { ref?: Ref<HTMLHeadingElement> }) {
  return <PrimitiveDialogTitle className={cx('ts-dialog-title', className)} {...rest} />;
}

export function AlertDialogDescription({
  className,
  ...rest
}: HTMLAttributes<HTMLParagraphElement> & { ref?: Ref<HTMLParagraphElement> }) {
  return (
    <PrimitiveDialogDescription className={cx('ts-dialog-description', className)} {...rest} />
  );
}

export function AlertDialogAction({ variant = 'danger', children, ...rest }: ButtonProps) {
  return (
    <PrimitiveDialogClose asChild>
      <Button variant={variant} {...rest}>
        {children}
      </Button>
    </PrimitiveDialogClose>
  );
}

export function AlertDialogCancel({
  variant = 'outline',
  children = 'Cancel',
  ...rest
}: ButtonProps & Partial<DialogCloseProps>) {
  return (
    <PrimitiveDialogClose asChild>
      <Button variant={variant} {...rest}>
        {children}
      </Button>
    </PrimitiveDialogClose>
  );
}
