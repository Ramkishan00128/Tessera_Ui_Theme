'use client';

import { toMotionCssVars, useMotionConfig } from '@tessera-ui/motion';
import {
  Tooltip as PrimitiveTooltip,
  TooltipContent as PrimitiveTooltipContent,
  TooltipPortal as PrimitiveTooltipPortal,
  TooltipProvider as PrimitiveTooltipProvider,
  TooltipTrigger as PrimitiveTooltipTrigger,
  type TooltipContentProps,
  type TooltipProps,
  type TooltipTriggerProps,
} from '@tessera-ui/primitives';
import { cx } from '@tessera-ui/utils';

export const TooltipProvider = PrimitiveTooltipProvider;

export function Tooltip(props: TooltipProps) {
  return <PrimitiveTooltip {...props} />;
}

export function TooltipTrigger(props: TooltipTriggerProps) {
  return <PrimitiveTooltipTrigger {...props} />;
}

export function TooltipContent({ className, style, ...rest }: TooltipContentProps) {
  const ctx = useMotionConfig();
  const resolved = ctx.resolvePreset('popoverOrigin');
  const isStatic = resolved.disabled || resolved.reducedMotion;

  return (
    <PrimitiveTooltipPortal>
      <PrimitiveTooltipContent
        data-motion-preset={isStatic ? undefined : 'popoverOrigin'}
        className={cx('ts-tooltip-content', className)}
        style={{
          ...(isStatic ? undefined : toMotionCssVars(resolved)),
          ...style,
        }}
        {...rest}
      />
    </PrimitiveTooltipPortal>
  );
}
