'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { useId } from '@tessera-ui/hooks';
import { useMotionConfig } from '@tessera-ui/motion';
import {
  RadioGroup as PrimitiveRadioGroup,
  RadioGroupIndicator as PrimitiveRadioGroupIndicator,
  RadioGroupItem as PrimitiveRadioGroupItem,
  type RadioGroupItemProps as PrimitiveRadioGroupItemProps,
  type RadioGroupProps as PrimitiveRadioGroupProps,
} from '@tessera-ui/primitives';
import { cx } from '@tessera-ui/utils';
import { getFormFieldDescribedBy, useFormFieldContext } from './context.ts';

interface RadioStyleContextValue {
  size: 'sm' | 'md' | 'lg';
  variant: 'default' | 'card' | 'segmented';
}

const RadioStyleContext = createContext<RadioStyleContextValue>({
  size: 'md',
  variant: 'default',
});

export interface RadioGroupProps extends PrimitiveRadioGroupProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'card' | 'segmented';
  invalid?: boolean;
}

export function RadioGroup({
  size = 'md',
  variant = 'default',
  orientation = 'vertical',
  invalid,
  disabled,
  required,
  className,
  'aria-describedby': ariaDescribedBy,
  children,
  ...rest
}: RadioGroupProps) {
  const field = useFormFieldContext();
  const isInvalid = invalid ?? field?.invalid ?? false;
  const isDisabled = Boolean(disabled ?? field?.disabled ?? false);
  const isRequired = Boolean(required ?? field?.required ?? false);
  const describedBy = getFormFieldDescribedBy(field, ariaDescribedBy);

  return (
    <RadioStyleContext.Provider value={{ size, variant }}>
      <PrimitiveRadioGroup
        orientation={variant === 'segmented' ? 'horizontal' : orientation}
        disabled={isDisabled}
        required={isRequired}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy}
        className={cx(
          'ts-radio-group',
          `ts-radio-group--${variant}`,
          `ts-radio-group--${variant === 'segmented' ? 'horizontal' : orientation}`,
          className,
        )}
        {...rest}
      >
        {children}
      </PrimitiveRadioGroup>
    </RadioStyleContext.Provider>
  );
}

export interface RadioGroupItemProps extends Omit<PrimitiveRadioGroupItemProps, 'children'> {
  label?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}

export function RadioGroupItem({
  id,
  value,
  label,
  description,
  children,
  className,
  ...rest
}: RadioGroupItemProps) {
  const styleCtx = useContext(RadioStyleContext);
  const autoId = useId();
  const itemId = id ?? autoId;
  const { reducedMotion, enabled } = useMotionConfig();
  const isStatic = reducedMotion || !enabled;

  if (styleCtx.variant === 'segmented') {
    return (
      <PrimitiveRadioGroupItem
        id={itemId}
        value={value}
        className={cx(
          'ts-radio-segmented-item',
          `ts-radio-segmented-item--${styleCtx.size}`,
          className,
        )}
        {...rest}
      >
        {label ?? children ?? value}
      </PrimitiveRadioGroupItem>
    );
  }

  const radioControl = (
    <PrimitiveRadioGroupItem
      id={itemId}
      value={value}
      data-motion-reduced={isStatic ? 'true' : undefined}
      className={cx('ts-radio', `ts-radio--${styleCtx.size}`, !label && !children && className)}
      {...rest}
    >
      <PrimitiveRadioGroupIndicator className="ts-radio-indicator" />
    </PrimitiveRadioGroupItem>
  );

  if (!label && !description && !children) {
    return radioControl;
  }

  return (
    <div
      className={cx(
        'ts-choice-row',
        styleCtx.variant === 'card' && 'ts-choice-row--card',
        className,
      )}
    >
      {radioControl}
      <div className="ts-choice-text">
        <label htmlFor={itemId} className="ts-choice-label">
          {label ?? children}
        </label>
        {description && <span className="ts-choice-desc">{description}</span>}
      </div>
    </div>
  );
}
