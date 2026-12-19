'use client';

import {
  useRef,
  type ClipboardEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type Ref,
} from 'react';
import { useControllableState } from '@tessera-ui/hooks';
import { cx, KEYS } from '@tessera-ui/utils';
import { getFormFieldDescribedBy, useFormFieldContext } from './context.ts';

export interface InputOTPProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  pattern?: 'numeric' | 'alphanumeric';
  mask?: boolean;
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
  disabled?: boolean;
  name?: string;
  ref?: Ref<HTMLDivElement>;
}

export function InputOTP({
  length = 6,
  value,
  defaultValue = '',
  onValueChange,
  onComplete,
  pattern = 'numeric',
  mask = false,
  size = 'md',
  invalid,
  disabled,
  name,
  id,
  className,
  'aria-describedby': ariaDescribedBy,
  ref,
  ...rest
}: InputOTPProps) {
  const field = useFormFieldContext();
  const [code, setCode] = useControllableState({
    prop: value,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const slotRefs = useRef<Array<HTMLInputElement | null>>([]);
  const isInvalid = invalid ?? field?.invalid ?? false;
  const isDisabled = Boolean(disabled ?? field?.disabled ?? false);
  const describedBy = getFormFieldDescribedBy(field, ariaDescribedBy);

  const sanitize = (raw: string) =>
    pattern === 'numeric' ? raw.replace(/[^0-9]/g, '') : raw.replace(/[^a-zA-Z0-9]/g, '');

  const chars = Array.from({ length }, (_, idx) => code[idx] ?? '');

  const commitChars = (nextChars: string[]) => {
    const joined = nextChars.join('').slice(0, length);
    setCode(joined);
    if (joined.length === length) {
      onComplete?.(joined);
    }
  };

  const handleSlotChange = (index: number, raw: string) => {
    const clean = sanitize(raw);
    if (!clean) {
      const next = chars.slice();
      next[index] = '';
      commitChars(next);
      return;
    }

    const next = chars.slice();
    let cursor = index;
    for (const ch of clean) {
      if (cursor >= length) break;
      next[cursor] = ch;
      cursor += 1;
    }
    commitChars(next);
    const focusTarget = Math.min(length - 1, cursor);
    slotRefs.current[focusTarget]?.focus();
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === KEYS.ArrowLeft) {
      event.preventDefault();
      slotRefs.current[Math.max(0, index - 1)]?.focus();
    } else if (event.key === KEYS.ArrowRight) {
      event.preventDefault();
      slotRefs.current[Math.min(length - 1, index + 1)]?.focus();
    } else if (event.key === KEYS.Home) {
      event.preventDefault();
      slotRefs.current[0]?.focus();
    } else if (event.key === KEYS.End) {
      event.preventDefault();
      slotRefs.current[length - 1]?.focus();
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      const next = chars.slice();
      if (next[index]) {
        next[index] = '';
        commitChars(next);
      } else if (index > 0) {
        next[index - 1] = '';
        commitChars(next);
        slotRefs.current[index - 1]?.focus();
      }
    }
  };

  const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = sanitize(event.clipboardData.getData('text'));
    if (!pasted) return;
    handleSlotChange(index, pasted);
  };

  return (
    <div
      ref={ref}
      role="group"
      aria-label={rest['aria-label'] ?? 'One-time verification code'}
      data-invalid={isInvalid ? 'true' : undefined}
      data-disabled={isDisabled ? '' : undefined}
      className={cx('ts-otp', `ts-otp--${size}`, isInvalid && 'ts-otp--invalid', className)}
      {...rest}
    >
      {chars.map((char, idx) => (
        <input
          key={idx}
          ref={(el) => {
            slotRefs.current[idx] = el;
          }}
          id={idx === 0 ? (id ?? field?.id) : undefined}
          type={mask ? 'password' : 'text'}
          inputMode={pattern === 'numeric' ? 'numeric' : 'text'}
          autoComplete={idx === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          disabled={isDisabled}
          value={char}
          aria-label={`Digit ${idx + 1} of ${length}`}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy}
          className={cx('ts-otp-slot', char && 'ts-otp-slot--filled')}
          onChange={(e) => handleSlotChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={(e) => handlePaste(idx, e)}
          onFocus={(e) => e.currentTarget.select()}
        />
      ))}
      {name ? <input type="hidden" name={name} value={code} /> : null}
    </div>
  );
}
