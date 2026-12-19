'use client';

import {
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { CloseIcon } from '@tessera-ui/icons';
import { composeRefs, cx } from '@tessera-ui/utils';
import { Spinner } from '../feedback/Spinner.tsx';
import { getFormFieldDescribedBy, useFormFieldContext } from './context.ts';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  variant?: 'outline' | 'filled' | 'ghost' | 'underline';
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
  loading?: boolean;
  leadingAddon?: ReactNode;
  trailingAddon?: ReactNode;
  clearable?: boolean;
  onClear?: () => void;
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  variant = 'outline',
  size = 'md',
  invalid,
  loading = false,
  disabled,
  readOnly,
  required,
  leadingAddon,
  trailingAddon,
  clearable = false,
  onClear,
  onChange,
  id,
  value,
  defaultValue,
  className,
  'aria-describedby': ariaDescribedBy,
  ref,
  ...rest
}: InputProps) {
  const field = useFormFieldContext();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uncontrolledHasValue, setUncontrolledHasValue] = useState(() =>
    Boolean(defaultValue !== undefined && String(defaultValue).length > 0),
  );
  const isInvalid = invalid ?? field?.invalid ?? false;
  const isDisabled = Boolean(disabled ?? field?.disabled ?? false);
  const isRequired = Boolean(required ?? field?.required ?? false);
  const resolvedId = id ?? field?.id;
  const describedBy = getFormFieldDescribedBy(field, ariaDescribedBy);
  const hasValue = value !== undefined ? String(value).length > 0 : uncontrolledHasValue;
  const showClear = clearable && !isDisabled && !readOnly && hasValue;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (value === undefined) {
      setUncontrolledHasValue(event.target.value.length > 0);
    }
    onChange?.(event);
  };

  const hasAddons = Boolean(leadingAddon || trailingAddon || loading || clearable);

  if (!hasAddons) {
    return (
      <input
        ref={composeRefs(ref, inputRef)}
        id={resolvedId}
        disabled={isDisabled}
        readOnly={readOnly}
        required={isRequired}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy}
        aria-busy={loading || undefined}
        data-invalid={isInvalid ? 'true' : undefined}
        className={cx(
          'ts-input',
          `ts-input--${variant}`,
          `ts-input--${size}`,
          isInvalid && 'ts-input--invalid',
          className,
        )}
        {...rest}
      />
    );
  }

  return (
    <div
      data-invalid={isInvalid ? 'true' : undefined}
      data-disabled={isDisabled ? '' : undefined}
      className={cx(
        'ts-input-wrap',
        `ts-input-wrap--${variant}`,
        `ts-input-wrap--${size}`,
        isInvalid && 'ts-input-wrap--invalid',
        isDisabled && 'ts-input-wrap--disabled',
        className,
      )}
    >
      {leadingAddon && (
        <span className="ts-input-addon ts-input-addon--leading">{leadingAddon}</span>
      )}
      <input
        ref={composeRefs(ref, inputRef)}
        id={resolvedId}
        disabled={isDisabled}
        readOnly={readOnly}
        required={isRequired}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy}
        aria-busy={loading || undefined}
        className="ts-input-inner"
        {...rest}
      />
      {loading && <Spinner size="xs" tone="muted" label="Loading input" />}
      {showClear && !loading && (
        <button
          type="button"
          aria-label="Clear input"
          className="ts-input-clear"
          onClick={() => {
            if (value === undefined && inputRef.current) {
              inputRef.current.value = '';
              setUncontrolledHasValue(false);
            }
            onClear?.();
            inputRef.current?.focus();
          }}
        >
          <CloseIcon size={13} />
        </button>
      )}
      {trailingAddon && (
        <span className="ts-input-addon ts-input-addon--trailing">{trailingAddon}</span>
      )}
    </div>
  );
}
