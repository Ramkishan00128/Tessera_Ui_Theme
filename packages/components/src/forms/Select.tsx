'use client';

import { type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { CheckIcon, ChevronDownIcon } from '@tessera-ui/icons';
import { toMotionCssVars, useMotionConfig } from '@tessera-ui/motion';
import {
  Select as PrimitiveSelect,
  SelectContent as PrimitiveSelectContent,
  SelectGroup as PrimitiveSelectGroup,
  SelectItem as PrimitiveSelectItem,
  SelectItemIndicator as PrimitiveSelectItemIndicator,
  SelectItemText as PrimitiveSelectItemText,
  SelectLabel as PrimitiveSelectLabel,
  SelectPortal as PrimitiveSelectPortal,
  SelectSeparator as PrimitiveSelectSeparator,
  SelectTrigger as PrimitiveSelectTrigger,
  SelectValue as PrimitiveSelectValue,
  SelectViewport as PrimitiveSelectViewport,
  type SelectContentProps,
  type SelectItemProps,
  type SelectProps,
  type SelectTriggerProps,
} from '@tessera-ui/primitives';
import { cx } from '@tessera-ui/utils';
import { Spinner } from '../feedback/Spinner.tsx';
import { getFormFieldDescribedBy, useFormFieldContext } from './context.ts';

export function Select({ disabled, required, ...rest }: SelectProps) {
  const field = useFormFieldContext();
  return (
    <PrimitiveSelect
      disabled={disabled ?? field?.disabled}
      required={required ?? field?.required}
      {...rest}
    />
  );
}

export interface StyledSelectTriggerProps extends SelectTriggerProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'outline' | 'filled';
  invalid?: boolean;
  loading?: boolean;
}

export function SelectTrigger({
  size = 'md',
  variant = 'outline',
  invalid,
  loading = false,
  id,
  className,
  children,
  'aria-describedby': ariaDescribedBy,
  ...rest
}: StyledSelectTriggerProps) {
  const field = useFormFieldContext();
  const isInvalid = invalid ?? field?.invalid ?? false;
  const describedBy = getFormFieldDescribedBy(field, ariaDescribedBy);

  return (
    <PrimitiveSelectTrigger
      id={id ?? field?.id}
      aria-invalid={isInvalid || undefined}
      aria-describedby={describedBy}
      aria-busy={loading || undefined}
      data-invalid={isInvalid ? 'true' : undefined}
      className={cx(
        'ts-select-trigger',
        `ts-select-trigger--${size}`,
        `ts-select-trigger--${variant}`,
        isInvalid && 'ts-select-trigger--invalid',
        className,
      )}
      {...rest}
    >
      <span className="ts-select-trigger-value">{children}</span>
      {loading ? (
        <Spinner size="xs" tone="muted" label="Loading options" />
      ) : (
        <ChevronDownIcon size={15} className="ts-select-chevron" aria-hidden="true" />
      )}
    </PrimitiveSelectTrigger>
  );
}

export const SelectValue = PrimitiveSelectValue;
export const SelectGroup = PrimitiveSelectGroup;

export function SelectContent({ className, style, children, ...rest }: SelectContentProps) {
  const ctx = useMotionConfig();
  const resolved = ctx.resolvePreset('popoverOrigin');
  const isStatic = resolved.disabled || resolved.reducedMotion;

  return (
    <PrimitiveSelectPortal>
      <PrimitiveSelectContent
        data-motion-preset={isStatic ? undefined : 'popoverOrigin'}
        className={cx('ts-select-content', className)}
        style={{
          ...(isStatic ? undefined : toMotionCssVars(resolved)),
          ...style,
        }}
        {...rest}
      >
        <PrimitiveSelectViewport className="ts-select-viewport">{children}</PrimitiveSelectViewport>
      </PrimitiveSelectContent>
    </PrimitiveSelectPortal>
  );
}

export function SelectLabel({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return <PrimitiveSelectLabel ref={ref} className={cx('ts-select-label', className)} {...rest} />;
}

export function SelectSeparator({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <PrimitiveSelectSeparator
      ref={ref}
      className={cx('ts-select-separator', className)}
      {...rest}
    />
  );
}

export function SelectItem({ className, children, ...rest }: SelectItemProps) {
  return (
    <PrimitiveSelectItem className={cx('ts-select-item', className)} {...rest}>
      <PrimitiveSelectItemText className="ts-select-item-text">{children}</PrimitiveSelectItemText>
      <PrimitiveSelectItemIndicator className="ts-select-item-indicator">
        <CheckIcon size={14} />
      </PrimitiveSelectItemIndicator>
    </PrimitiveSelectItem>
  );
}

export type { SelectProps, SelectTriggerProps, SelectContentProps, SelectItemProps, ReactNode };
