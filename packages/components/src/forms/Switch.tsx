'use client';

import { type ReactNode } from 'react';
import { useId } from '@tessera-ui/hooks';
import { useMotionConfig } from '@tessera-ui/motion';
import {
  Switch as PrimitiveSwitch,
  SwitchThumb as PrimitiveSwitchThumb,
  type SwitchProps as PrimitiveSwitchProps,
} from '@tessera-ui/primitives';
import { cx } from '@tessera-ui/utils';
import { getFormFieldDescribedBy, useFormFieldContext } from './context.ts';

export interface SwitchProps extends Omit<PrimitiveSwitchProps, 'children'> {
  size?: 'sm' | 'md' | 'lg';
  label?: ReactNode;
  description?: ReactNode;
  loading?: boolean;
}

export function Switch({
  id,
  size = 'md',
  label,
  description,
  loading = false,
  disabled,
  required,
  className,
  'aria-describedby': ariaDescribedBy,
  ...rest
}: SwitchProps) {
  const field = useFormFieldContext();
  const autoId = useId();
  const switchId = id ?? (label ? autoId : (field?.id ?? autoId));
  const { reducedMotion, enabled } = useMotionConfig();
  const isStatic = reducedMotion || !enabled;

  const isDisabled = Boolean(disabled ?? field?.disabled ?? loading);
  const isRequired = Boolean(required ?? field?.required ?? false);
  const describedBy = getFormFieldDescribedBy(field, ariaDescribedBy);

  const toggle = (
    <PrimitiveSwitch
      id={switchId}
      disabled={isDisabled}
      required={isRequired}
      aria-busy={loading || undefined}
      aria-describedby={describedBy}
      data-motion-reduced={isStatic ? 'true' : undefined}
      className={cx('ts-switch', `ts-switch--${size}`, !label && className)}
      {...rest}
    >
      <PrimitiveSwitchThumb className="ts-switch-thumb" />
    </PrimitiveSwitch>
  );

  if (!label && !description) {
    return toggle;
  }

  return (
    <div className={cx('ts-switch-row', isDisabled && 'ts-choice-row--disabled', className)}>
      <div className="ts-choice-text">
        {label && (
          <label htmlFor={switchId} className="ts-choice-label">
            {label}
          </label>
        )}
        {description && <span className="ts-choice-desc">{description}</span>}
      </div>
      {toggle}
    </div>
  );
}
