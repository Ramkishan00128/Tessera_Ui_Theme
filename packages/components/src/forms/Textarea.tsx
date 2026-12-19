'use client';

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type TextareaHTMLAttributes,
  type Ref,
} from 'react';
import { composeRefs, cx } from '@tessera-ui/utils';
import { getFormFieldDescribedBy, useFormFieldContext } from './context.ts';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant?: 'outline' | 'filled' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
  autoResize?: boolean;
  showCount?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
}

export function Textarea({
  variant = 'outline',
  size = 'md',
  invalid,
  autoResize = false,
  showCount = false,
  maxLength,
  disabled,
  required,
  id,
  value,
  defaultValue,
  onChange,
  className,
  'aria-describedby': ariaDescribedBy,
  ref,
  ...rest
}: TextareaProps) {
  const field = useFormFieldContext();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [uncontrolledLength, setUncontrolledLength] = useState(
    () => String(defaultValue ?? '').length,
  );

  const isInvalid = invalid ?? field?.invalid ?? false;
  const isDisabled = Boolean(disabled ?? field?.disabled ?? false);
  const isRequired = Boolean(required ?? field?.required ?? false);
  const resolvedId = id ?? field?.id;
  const describedBy = getFormFieldDescribedBy(field, ariaDescribedBy);

  const currentLength = value !== undefined ? String(value).length : uncontrolledLength;

  useEffect(() => {
    const el = textareaRef.current;
    if (!autoResize || !el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(76, el.scrollHeight)}px`;
  }, [autoResize, value, currentLength]);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setUncontrolledLength(event.target.value.length);
    if (autoResize) {
      event.target.style.height = 'auto';
      event.target.style.height = `${Math.max(76, event.target.scrollHeight)}px`;
    }
    onChange?.(event);
  };

  return (
    <div className={cx('ts-textarea-wrap', className)}>
      <textarea
        ref={composeRefs(ref, textareaRef)}
        id={resolvedId}
        disabled={isDisabled}
        required={isRequired}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy}
        data-invalid={isInvalid ? 'true' : undefined}
        className={cx(
          'ts-textarea',
          `ts-textarea--${variant}`,
          `ts-textarea--${size}`,
          isInvalid && 'ts-textarea--invalid',
          autoResize && 'ts-textarea--autoresize',
        )}
        onChange={handleChange}
        {...rest}
      />
      {showCount && (
        <div className="ts-textarea-count ts-text--numeric">
          {maxLength !== undefined ? `${currentLength} / ${maxLength}` : currentLength}
        </div>
      )}
    </div>
  );
}
