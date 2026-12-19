'use client';

import { type LabelHTMLAttributes, type ReactNode, type Ref } from 'react';
import { cx } from '@tessera-ui/utils';
import { useFormFieldContext } from './context.ts';

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  size?: 'sm' | 'md' | 'lg';
  required?: boolean;
  optional?: boolean;
  disabled?: boolean;
  ref?: Ref<HTMLLabelElement>;
  children: ReactNode;
}

export function Label({
  size = 'md',
  required,
  optional = false,
  disabled,
  htmlFor,
  id,
  className,
  children,
  ref,
  ...rest
}: LabelProps) {
  const field = useFormFieldContext();
  const isRequired = required ?? field?.required ?? false;
  const isDisabled = disabled ?? field?.disabled ?? false;

  return (
    <label
      ref={ref}
      id={id ?? field?.labelId}
      htmlFor={htmlFor ?? field?.id}
      data-disabled={isDisabled ? '' : undefined}
      className={cx('ts-label', `ts-label--${size}`, isDisabled && 'ts-label--disabled', className)}
      {...rest}
    >
      <span>{children}</span>
      {isRequired && (
        <span className="ts-label-required" aria-hidden="true">
          *
        </span>
      )}
      {!isRequired && optional && <span className="ts-label-optional">(Optional)</span>}
    </label>
  );
}
