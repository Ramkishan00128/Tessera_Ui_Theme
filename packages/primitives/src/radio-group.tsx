'use client';

import {
  useMemo,
  type ButtonHTMLAttributes,
  type FocusEvent,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useTesseraConfig } from '@tessera-ui/core';
import { useControllableState } from '@tessera-ui/hooks';
import { createPrimitiveContext } from './context.tsx';
import { RovingFocusGroup, RovingFocusItem } from './roving-focus.tsx';
import { Slot } from './slot.tsx';

interface RadioGroupContextValue {
  value: string;
  onValueChange: (value: string) => void;
  name?: string;
  disabled: boolean;
  required: boolean;
  orientation: 'horizontal' | 'vertical';
}

const [RadioGroupProvider, useRadioGroupContext] =
  createPrimitiveContext<RadioGroupContextValue>('RadioGroup');

interface RadioItemContextValue {
  checked: boolean;
  disabled: boolean;
}

const [RadioItemProvider, useRadioItemContext] =
  createPrimitiveContext<RadioItemContextValue>('RadioGroupItem');

export interface RadioGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'dir'> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  orientation?: 'horizontal' | 'vertical';
  dir?: 'ltr' | 'rtl';
  loop?: boolean;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

export function RadioGroup({
  value,
  defaultValue = '',
  onValueChange,
  name,
  disabled = false,
  required = false,
  orientation = 'vertical',
  dir,
  loop = true,
  children,
  ref,
  ...rest
}: RadioGroupProps) {
  const config = useTesseraConfig();
  const resolvedDir = dir ?? config.dir;
  const [selected, setSelected] = useControllableState({
    prop: value,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const ctxValue = useMemo<RadioGroupContextValue>(
    () => ({
      value: selected,
      onValueChange: setSelected,
      name,
      disabled,
      required,
      orientation,
    }),
    [selected, setSelected, name, disabled, required, orientation],
  );

  return (
    <RadioGroupProvider value={ctxValue}>
      <RovingFocusGroup
        ref={ref}
        role="radiogroup"
        aria-required={required || undefined}
        aria-orientation={orientation}
        orientation={orientation}
        dir={resolvedDir}
        loop={loop}
        currentTabStopId={selected || null}
        onCurrentTabStopIdChange={(id) => {
          if (id) setSelected(id);
        }}
        data-disabled={disabled ? '' : undefined}
        {...rest}
      >
        {children}
      </RovingFocusGroup>
    </RadioGroupProvider>
  );
}

export interface RadioGroupItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function RadioGroupItem({
  value,
  disabled = false,
  asChild = false,
  onClick,
  onFocus,
  children,
  ref,
  ...rest
}: RadioGroupItemProps) {
  const group = useRadioGroupContext('RadioGroupItem');
  const isDisabled = group.disabled || disabled;
  const checked = group.value === value;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented && !isDisabled) {
      group.onValueChange(value);
    }
  };

  const handleFocus = (event: FocusEvent<HTMLButtonElement>) => {
    onFocus?.(event);
    if (!isDisabled && group.value !== value) {
      // Arrow-key navigation triggers focus change; commit selection per WAI-ARIA RadioGroup.
      if (document.activeElement === event.currentTarget) {
        group.onValueChange(value);
      }
    }
  };

  const itemCtx = useMemo(() => ({ checked, disabled: isDisabled }), [checked, isDisabled]);
  const shared = {
    type: 'button' as const,
    role: 'radio' as const,
    disabled: isDisabled,
    'aria-checked': checked,
    'data-state': checked ? 'checked' : 'unchecked',
    'data-disabled': isDisabled ? '' : undefined,
    onClick: handleClick,
    onFocus: handleFocus,
    ...rest,
  };

  return (
    <RadioItemProvider value={itemCtx}>
      <RovingFocusItem asChild tabStopId={value} disabled={isDisabled}>
        {asChild ? (
          <Slot ref={ref as Ref<HTMLElement>} {...shared}>
            {children}
          </Slot>
        ) : (
          <button ref={ref} {...shared}>
            {children}
          </button>
        )}
      </RovingFocusItem>
      {group.name ? (
        <input
          type="radio"
          name={group.name}
          value={value}
          checked={checked}
          disabled={isDisabled}
          required={group.required}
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
    </RadioItemProvider>
  );
}

export interface RadioGroupIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
  forceMount?: boolean;
  ref?: Ref<HTMLSpanElement>;
}

export function RadioGroupIndicator({
  forceMount = false,
  children,
  ref,
  ...rest
}: RadioGroupIndicatorProps) {
  const ctx = useRadioItemContext('RadioGroupIndicator');
  if (!ctx.checked && !forceMount) {
    return null;
  }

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
