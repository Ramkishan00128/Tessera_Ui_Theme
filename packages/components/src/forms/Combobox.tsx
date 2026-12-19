'use client';

import { type HTMLAttributes, type Ref } from 'react';
import { CheckIcon, ChevronDownIcon, CloseIcon } from '@tessera-ui/icons';
import { toMotionCssVars, useMotionConfig } from '@tessera-ui/motion';
import {
  Combobox as PrimitiveCombobox,
  ComboboxAnchor as PrimitiveComboboxAnchor,
  ComboboxClear as PrimitiveComboboxClear,
  ComboboxContent as PrimitiveComboboxContent,
  ComboboxEmpty as PrimitiveComboboxEmpty,
  ComboboxGroup as PrimitiveComboboxGroup,
  ComboboxInput as PrimitiveComboboxInput,
  ComboboxItem as PrimitiveComboboxItem,
  ComboboxItemIndicator as PrimitiveComboboxItemIndicator,
  ComboboxItemText as PrimitiveComboboxItemText,
  ComboboxLabel as PrimitiveComboboxLabel,
  ComboboxPortal as PrimitiveComboboxPortal,
  ComboboxTrigger as PrimitiveComboboxTrigger,
  type ComboboxContentProps,
  type ComboboxInputProps,
  type ComboboxItemProps,
  type ComboboxProps,
} from '@tessera-ui/primitives';
import { cx } from '@tessera-ui/utils';
import { getFormFieldDescribedBy, useFormFieldContext } from './context.ts';

export function Combobox({ disabled, required, ...rest }: ComboboxProps) {
  const field = useFormFieldContext();
  return (
    <PrimitiveCombobox
      disabled={disabled ?? field?.disabled}
      required={required ?? field?.required}
      {...rest}
    />
  );
}

export interface StyledComboboxInputProps extends Omit<ComboboxInputProps, 'size'> {
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
  clearable?: boolean;
}

export function ComboboxAnchor({
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <PrimitiveComboboxAnchor ref={ref} className={cx('ts-combobox-anchor', className)} {...rest}>
      {children}
    </PrimitiveComboboxAnchor>
  );
}

export function ComboboxInput({
  size = 'md',
  invalid,
  clearable = true,
  id,
  className,
  'aria-describedby': ariaDescribedBy,
  ...rest
}: StyledComboboxInputProps) {
  const field = useFormFieldContext();
  const isInvalid = invalid ?? field?.invalid ?? false;
  const describedBy = getFormFieldDescribedBy(field, ariaDescribedBy);

  return (
    <div
      data-invalid={isInvalid ? 'true' : undefined}
      className={cx(
        'ts-combobox-input-wrap',
        `ts-combobox-input-wrap--${size}`,
        isInvalid && 'ts-input-wrap--invalid',
        className,
      )}
    >
      <PrimitiveComboboxInput
        id={id ?? field?.id}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy}
        className="ts-combobox-input"
        {...rest}
      />
      {clearable && (
        <PrimitiveComboboxClear className="ts-combobox-clear" aria-label="Clear selection">
          <CloseIcon size={13} />
        </PrimitiveComboboxClear>
      )}
      <PrimitiveComboboxTrigger className="ts-combobox-trigger" aria-label="Toggle options">
        <ChevronDownIcon size={15} />
      </PrimitiveComboboxTrigger>
    </div>
  );
}

export function ComboboxContent({ className, style, children, ...rest }: ComboboxContentProps) {
  const ctx = useMotionConfig();
  const resolved = ctx.resolvePreset('popoverOrigin');
  const isStatic = resolved.disabled || resolved.reducedMotion;

  return (
    <PrimitiveComboboxPortal>
      <PrimitiveComboboxContent
        data-motion-preset={isStatic ? undefined : 'popoverOrigin'}
        className={cx('ts-combobox-content', className)}
        style={{
          ...(isStatic ? undefined : toMotionCssVars(resolved)),
          ...style,
        }}
        {...rest}
      >
        {children}
      </PrimitiveComboboxContent>
    </PrimitiveComboboxPortal>
  );
}

export function ComboboxEmpty({
  className,
  children = 'No matching options.',
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <PrimitiveComboboxEmpty ref={ref} className={cx('ts-combobox-empty', className)} {...rest}>
      {children}
    </PrimitiveComboboxEmpty>
  );
}

export const ComboboxGroup = PrimitiveComboboxGroup;

export function ComboboxLabel({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <PrimitiveComboboxLabel ref={ref} className={cx('ts-select-label', className)} {...rest} />
  );
}

export function ComboboxItem({ className, children, ...rest }: ComboboxItemProps) {
  return (
    <PrimitiveComboboxItem className={cx('ts-combobox-item', className)} {...rest}>
      <PrimitiveComboboxItemText className="ts-select-item-text">
        {children}
      </PrimitiveComboboxItemText>
      <PrimitiveComboboxItemIndicator className="ts-select-item-indicator">
        <CheckIcon size={14} />
      </PrimitiveComboboxItemIndicator>
    </PrimitiveComboboxItem>
  );
}

export type { ComboboxProps, ComboboxInputProps, ComboboxContentProps, ComboboxItemProps };
