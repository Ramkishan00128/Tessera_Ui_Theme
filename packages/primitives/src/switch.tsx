'use client';

import {
  useEffect,
  useMemo,
  useRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useControllableState } from '@tessera-ui/hooks';
import { createPrimitiveContext } from './context.tsx';
import { Slot } from './slot.tsx';

interface SwitchContextValue {
  checked: boolean;
  disabled: boolean;
}

const [SwitchProvider, useSwitchContext] = createPrimitiveContext<SwitchContextValue>('Switch');

export interface SwitchProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  required?: boolean;
  name?: string;
  value?: string;
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
  children?: ReactNode;
}

export function Switch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  required = false,
  name,
  value = 'on',
  asChild = false,
  onClick,
  children,
  ref,
  ...rest
}: SwitchProps) {
  const [isChecked, setIsChecked] = useControllableState({
    prop: checked,
    defaultProp: defaultChecked,
    onChange: onCheckedChange,
  });

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const handleReset = () => setIsChecked(defaultChecked);
    form.addEventListener('reset', handleReset);
    return () => form.removeEventListener('reset', handleReset);
  }, [defaultChecked, setIsChecked]);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented && !disabled) {
      setIsChecked((prev) => !prev);
    }
  };

  const ctx = useMemo(() => ({ checked: isChecked, disabled }), [isChecked, disabled]);
  const shared = {
    type: 'button' as const,
    role: 'switch' as const,
    disabled,
    'aria-checked': isChecked,
    'aria-required': required || undefined,
    'data-state': isChecked ? 'checked' : 'unchecked',
    'data-disabled': disabled ? '' : undefined,
    onClick: handleClick,
    ...rest,
  };

  return (
    <SwitchProvider value={ctx}>
      {asChild ? (
        <Slot ref={ref as Ref<HTMLElement>} {...shared}>
          {children}
        </Slot>
      ) : (
        <button ref={ref} {...shared}>
          {children}
        </button>
      )}
      {name ? (
        <input
          ref={inputRef}
          type="checkbox"
          name={name}
          value={value}
          checked={isChecked}
          disabled={disabled}
          required={required}
          readOnly
          tabIndex={-1}
          aria-hidden="true"
          style={{
            position: 'absolute',
            pointerEvents: 'none',
            opacity: 0,
            margin: 0,
            width: 1,
            height: 1,
          }}
        />
      ) : null}
    </SwitchProvider>
  );
}

export interface SwitchThumbProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement>;
}

export function SwitchThumb({ children, ref, ...rest }: SwitchThumbProps) {
  const ctx = useSwitchContext('SwitchThumb');
  return (
    <span
      ref={ref}
      data-state={ctx.checked ? 'checked' : 'unchecked'}
      data-disabled={ctx.disabled ? '' : undefined}
      {...rest}
    >
      {children}
    </span>
  );
}
