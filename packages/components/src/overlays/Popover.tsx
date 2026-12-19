'use client';

import { toMotionCssVars, useMotionConfig } from '@tessera-ui/motion';
import {
  Popover as PrimitivePopover,
  PopoverAnchor as PrimitivePopoverAnchor,
  PopoverClose as PrimitivePopoverClose,
  PopoverContent as PrimitivePopoverContent,
  PopoverPortal as PrimitivePopoverPortal,
  PopoverTrigger as PrimitivePopoverTrigger,
  type PopoverCloseProps,
  type PopoverContentProps,
  type PopoverProps,
  type PopoverTriggerProps,
} from '@tessera-ui/primitives';
import { cx } from '@tessera-ui/utils';

export function Popover(props: PopoverProps) {
  return <PrimitivePopover {...props} />;
}

export const PopoverAnchor = PrimitivePopoverAnchor;

export function PopoverTrigger(props: PopoverTriggerProps) {
  return <PrimitivePopoverTrigger {...props} />;
}

export function PopoverClose(props: PopoverCloseProps) {
  return <PrimitivePopoverClose {...props} />;
}

export function PopoverContent({ className, style, ...rest }: PopoverContentProps) {
  const ctx = useMotionConfig();
  const resolved = ctx.resolvePreset('popoverOrigin');
  const isStatic = resolved.disabled || resolved.reducedMotion;

  return (
    <PrimitivePopoverPortal>
      <PrimitivePopoverContent
        data-motion-preset={isStatic ? undefined : 'popoverOrigin'}
        className={cx('ts-popover-content', className)}
        style={{
          ...(isStatic ? undefined : toMotionCssVars(resolved)),
          ...style,
        }}
        {...rest}
      />
    </PrimitivePopoverPortal>
  );
}
