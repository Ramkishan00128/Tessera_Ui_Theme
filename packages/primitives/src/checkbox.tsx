'use client';

import {
  useEffect,
  useMemo,
  useRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useControllableState } from '@tessera-ui/hooks';
import { KEYS } from '@tessera-ui/utils';
import { createPrimitiveContext } from './context.tsx';
import { Slot } from './slot.tsx';

export type CheckedState = boolean | 'indeterminate';

interface CheckboxContextValue {
  checked: CheckedState;
  disabled: boolean;
}

const [CheckboxProvider, useCheckboxContext] =
  createPrimitiveContext<CheckboxContextValue>('Checkbox');

export interface CheckboxProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onChange' | 'defaultChecked'
> {
  checked?: CheckedState;
  defaultChecked?: CheckedState;
  onCheckedChange?: (checked: CheckedState) => void;
  required?: boolean;
  name?: string;
  value?: string;
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
  children?: ReactNode;
}

function getDataState(checked: CheckedState): 'checked' | 'unchecked' | 'indeterminate' {
  if (checked === 'indeterminate') return 'indeterminate';
  return checked ? 'checked' : 'unchecked';
}

export function Checkbox({
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  required = false,
  name,
  value = 'on',
  asChild = false,
  onClick,
  onKeyDown,
  children,
  ref,
  ...rest
}: CheckboxProps) {
  const [state, setState] = useControllableState<CheckedState>({
    prop: checked,
    defaultProp: defaultChecked,
    onChange: onCheckedChange,
  });

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.indeterminate = state === 'indeterminate';
  }, [state]);

  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const handleReset = () => setState(defaultChecked);
    form.addEventListener('reset', handleReset);
    return () => form.removeEventListener('reset', handleReset);
  }, [defaultChecked, setState]);

  const toggle = () => {
    if (disabled) return;
    setState((prev) => (prev === 'indeterminate' ? true : !prev));
  };

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) {
      toggle();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (!event.defaultPrevented && event.key === KEYS.Enter) {
      event.preventDefault();
    }
  };

  const dataState = getDataState(state);
  const ariaChecked = state === 'indeterminate' ? 'mixed' : Boolean(state);
  const ctxValue = useMemo(() => ({ checked: state, disabled }), [state, disabled]);

  const shared = {
    type: 'button' as const,
    role: 'checkbox' as const,
    disabled,
    'aria-checked': ariaChecked as boolean | 'mixed',
    'aria-required': required || undefined,
    'data-state': dataState,
    'data-disabled': disabled ? '' : undefined,
    onClick: handleClick,
    onKeyDown: handleKeyDown,
    ...rest,
  };

  return (
    <CheckboxProvider value={ctxValue}>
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
          checked={state === true}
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
    </CheckboxProvider>
  );
}

export interface CheckboxIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
  forceMount?: boolean;
  ref?: Ref<HTMLSpanElement>;
}

export function CheckboxIndicator({
  forceMount = false,
  children,
  ref,
  ...rest
}: CheckboxIndicatorProps) {
  const ctx = useCheckboxContext('CheckboxIndicator');
  const visible = ctx.checked === true || ctx.checked === 'indeterminate';

  if (!visible && !forceMount) {
    return null;
  }

  return (
    <span
      ref={ref}
      data-state={getDataState(ctx.checked)}
      data-disabled={ctx.disabled ? '' : undefined}
      {...rest}
    >
      {children}
    </span>
  );
}
