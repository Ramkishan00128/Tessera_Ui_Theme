'use client';

import { useState, type ChangeEvent, type InputHTMLAttributes, type Ref } from 'react';
import { useControllableState } from '@tessera-ui/hooks';
import { EyeIcon, EyeOffIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import { getFormFieldDescribedBy, useFormFieldContext } from './context.ts';

export interface PasswordInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size' | 'type'
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: 'outline' | 'filled' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
  showStrength?: boolean;
  ref?: Ref<HTMLInputElement>;
}

function getPasswordStrength(value: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  tone: 'neutral' | 'danger' | 'warning' | 'info' | 'success';
} {
  if (!value) return { score: 0, label: 'Enter password', tone: 'neutral' };
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value) || value.length >= 14) score += 1;
  if (score <= 1) return { score: 1, label: 'Weak', tone: 'danger' };
  if (score === 2) return { score: 2, label: 'Fair', tone: 'warning' };
  if (score === 3) return { score: 3, label: 'Good', tone: 'info' };
  return { score: 4, label: 'Strong', tone: 'success' };
}

export function PasswordInput({
  value,
  defaultValue = '',
  onValueChange,
  onChange,
  variant = 'outline',
  size = 'md',
  invalid,
  disabled,
  required,
  showStrength = false,
  id,
  className,
  'aria-describedby': ariaDescribedBy,
  ref,
  ...rest
}: PasswordInputProps) {
  const field = useFormFieldContext();
  const [visible, setVisible] = useState(false);
  const [currentValue, setCurrentValue] = useControllableState({
    prop: value,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const isInvalid = invalid ?? field?.invalid ?? false;
  const isDisabled = Boolean(disabled ?? field?.disabled ?? false);
  const isRequired = Boolean(required ?? field?.required ?? false);
  const describedBy = getFormFieldDescribedBy(field, ariaDescribedBy);

  const strength = showStrength ? getPasswordStrength(currentValue) : null;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setCurrentValue(event.target.value);
    onChange?.(event);
  };

  return (
    <div className={cx('ts-password-wrap', className)}>
      <div
        data-invalid={isInvalid ? 'true' : undefined}
        data-disabled={isDisabled ? '' : undefined}
        className={cx(
          'ts-input-wrap',
          `ts-input-wrap--${variant}`,
          `ts-input-wrap--${size}`,
          isInvalid && 'ts-input-wrap--invalid',
          isDisabled && 'ts-input-wrap--disabled',
        )}
      >
        <input
          ref={ref}
          id={id ?? field?.id}
          type={visible ? 'text' : 'password'}
          value={currentValue}
          disabled={isDisabled}
          required={isRequired}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy}
          className="ts-input-inner"
          onChange={handleChange}
          {...rest}
        />
        <button
          type="button"
          disabled={isDisabled}
          aria-pressed={visible}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="ts-input-clear ts-password-toggle"
          onClick={() => setVisible((prev) => !prev)}
        >
          {visible ? <EyeOffIcon size={15} /> : <EyeIcon size={15} />}
        </button>
      </div>

      {strength && (
        <div className="ts-password-strength" aria-live="polite">
          <div className="ts-password-strength-bars" aria-hidden="true">
            {[1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className={cx(
                  'ts-password-strength-bar',
                  step <= strength.score && `ts-password-strength-bar--${strength.tone}`,
                )}
              />
            ))}
          </div>
          <span className={cx('ts-password-strength-label', `ts-tone--${strength.tone}`)}>
            {strength.label}
          </span>
        </div>
      )}
    </div>
  );
}
