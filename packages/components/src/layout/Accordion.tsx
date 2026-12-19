'use client';

import { ChevronDownIcon } from '@tessera-ui/icons';
import { toMotionCssVars, useMotionConfig } from '@tessera-ui/motion';
import {
  Accordion as PrimitiveAccordion,
  AccordionContent as PrimitiveAccordionContent,
  AccordionHeader as PrimitiveAccordionHeader,
  AccordionItem as PrimitiveAccordionItem,
  AccordionTrigger as PrimitiveAccordionTrigger,
  type AccordionContentProps,
  type AccordionHeaderProps,
  type AccordionItemProps,
  type AccordionProps,
  type AccordionTriggerProps,
} from '@tessera-ui/primitives';
import { cx } from '@tessera-ui/utils';

export type StyledAccordionProps = AccordionProps & {
  variant?: 'bordered' | 'separated' | 'flush';
  size?: 'sm' | 'md' | 'lg';
};

export function Accordion({
  variant = 'bordered',
  size = 'md',
  className,
  ...rest
}: StyledAccordionProps) {
  return (
    <PrimitiveAccordion
      className={cx('ts-accordion', `ts-accordion--${variant}`, `ts-accordion--${size}`, className)}
      {...rest}
    />
  );
}

export function AccordionItem({ className, ...rest }: AccordionItemProps) {
  return <PrimitiveAccordionItem className={cx('ts-accordion-item', className)} {...rest} />;
}

export function AccordionHeader({ className, ...rest }: AccordionHeaderProps) {
  return <PrimitiveAccordionHeader className={cx('ts-accordion-header', className)} {...rest} />;
}

export function AccordionTrigger({ className, children, ...rest }: AccordionTriggerProps) {
  return (
    <PrimitiveAccordionTrigger className={cx('ts-accordion-trigger', className)} {...rest}>
      <span className="ts-accordion-trigger-text">{children}</span>
      <ChevronDownIcon size={16} className="ts-accordion-chevron" aria-hidden="true" />
    </PrimitiveAccordionTrigger>
  );
}

export function AccordionContent({ className, style, children, ...rest }: AccordionContentProps) {
  const motionCtx = useMotionConfig();
  const resolved = motionCtx.resolvePreset('accordionExpand');
  const isStatic = resolved.disabled || resolved.reducedMotion;

  return (
    <PrimitiveAccordionContent
      data-motion-preset={isStatic ? undefined : 'accordionExpand'}
      data-motion-reduced={isStatic ? 'true' : undefined}
      className={cx('ts-accordion-content', className)}
      style={{
        ...(isStatic ? undefined : toMotionCssVars(resolved)),
        ...style,
      }}
      {...rest}
    >
      <div className="ts-accordion-content-inner">{children}</div>
    </PrimitiveAccordionContent>
  );
}

export type {
  AccordionProps,
  AccordionItemProps,
  AccordionHeaderProps,
  AccordionTriggerProps,
  AccordionContentProps,
};
