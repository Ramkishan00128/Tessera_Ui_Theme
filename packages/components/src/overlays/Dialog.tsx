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

export function Dialog(props: DialogProps) {
  return <PrimitiveDialog {...props} />;
}

export function DialogTrigger(props: DialogTriggerProps) {
  return <PrimitiveDialogTrigger {...props} />;
}

export function DialogClose(props: DialogCloseProps) {
  return <PrimitiveDialogClose {...props} />;
}

export function DialogContent({ className, style, children, ...rest }: DialogContentProps) {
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
          data-motion-preset={isStatic ? undefined : 'dialogContent'}
          className={cx('ts-dialog-content', className)}
          style={{
            ...(isStatic ? undefined : toMotionCssVars(contentResolved)),
            ...style,
          }}
          {...rest}
        >
          {children}
        </PrimitiveDialogContent>
      </div>
    </PrimitiveDialogPortal>
  );
}

export function DialogHeader({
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

export function DialogFooter({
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

export function DialogTitle({
  className,
  ...rest
}: HTMLAttributes<HTMLHeadingElement> & { ref?: Ref<HTMLHeadingElement> }) {
  return <PrimitiveDialogTitle className={cx('ts-dialog-title', className)} {...rest} />;
}

export function DialogDescription({
  className,
  ...rest
}: HTMLAttributes<HTMLParagraphElement> & { ref?: Ref<HTMLParagraphElement> }) {
  return (
    <PrimitiveDialogDescription className={cx('ts-dialog-description', className)} {...rest} />
  );
}
