'use client';

import { type ReactNode } from 'react';
import { useId } from '@tessera-ui/hooks';
import { CheckIcon, MinusIcon } from '@tessera-ui/icons';
import { useMotionConfig } from '@tessera-ui/motion';
import {
  Checkbox as PrimitiveCheckbox,
  CheckboxIndicator as PrimitiveCheckboxIndicator,
  type CheckboxProps as PrimitiveCheckboxProps,
} from '@tessera-ui/primitives';
import { cx } from '@tessera-ui/utils';
import { getFormFieldDescribedBy, useFormFieldContext } from './context.ts';

export interface CheckboxProps extends Omit<PrimitiveCheckboxProps, 'children'> {
  label?: ReactNode;
  description?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'card';
  invalid?: boolean;
}

export function Checkbox({
  id,
  label,
  description,
  size = 'md',
  variant = 'default',
  invalid,
  disabled,
  required,
  className,
  'aria-describedby': ariaDescribedBy,
  checked,
  ...rest
}: CheckboxProps) {
  const field = useFormFieldContext();
  const autoId = useId();
  const checkboxId = id ?? (label ? autoId : (field?.id ?? autoId));
  const { reducedMotion, enabled } = useMotionConfig();
  const isStatic = reducedMotion || !enabled;

  const isInvalid = invalid ?? field?.invalid ?? false;
  const isDisabled = Boolean(disabled ?? field?.disabled ?? false);
  const isRequired = Boolean(required ?? field?.required ?? false);
  const describedBy = getFormFieldDescribedBy(field, ariaDescribedBy);

  const control = (
    <PrimitiveCheckbox
      id={checkboxId}
      checked={checked}
      disabled={isDisabled}
      required={isRequired}
      aria-invalid={isInvalid || undefined}
      aria-describedby={describedBy}
      data-motion-reduced={isStatic ? 'true' : undefined}
      className={cx(
        'ts-checkbox',
        `ts-checkbox--${size}`,
        isInvalid && 'ts-checkbox--invalid',
        !label && className,
      )}
      {...rest}
    >
      <PrimitiveCheckboxIndicator className="ts-checkbox-indicator">
        {checked === 'indeterminate' ? (
          <MinusIcon size={size === 'sm' ? 11 : 13} />
        ) : (
          <CheckIcon size={size === 'sm' ? 11 : 13} />
        )}
      </PrimitiveCheckboxIndicator>
    </PrimitiveCheckbox>
  );

  if (!label && !description) {
    return control;
  }

  return (
    <div
      className={cx(
        'ts-choice-row',
        variant === 'card' && 'ts-choice-row--card',
        isDisabled && 'ts-choice-row--disabled',
        className,
      )}
    >
      {control}
      <div className="ts-choice-text">
        {label && (
          <label htmlFor={checkboxId} className="ts-choice-label">
            {label}
          </label>
        )}
        {description && <span className="ts-choice-desc">{description}</span>}
      </div>
    </div>
  );
}
