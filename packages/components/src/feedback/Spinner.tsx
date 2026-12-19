'use client';

import { type HTMLAttributes, type Ref } from 'react';
import { useMotionConfig } from '@tessera-ui/motion';
import { cx } from '@tessera-ui/utils';

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  tone?: 'current' | 'accent' | 'muted' | 'onAccent';
  variant?: 'ring' | 'dots' | 'bars';
  label?: string;
  ref?: Ref<HTMLSpanElement>;
}

export function Spinner({
  size = 'md',
  tone = 'accent',
  variant = 'ring',
  label = 'Loading',
  className,
  ref,
  ...rest
}: SpinnerProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const isStatic = reducedMotion || !enabled;

  return (
    <span
      ref={ref}
      role="status"
      aria-label={label}
      data-motion-reduced={isStatic ? 'true' : undefined}
      className={cx(
        'ts-spinner',
        `ts-spinner--${size}`,
        `ts-spinner--${tone}`,
        `ts-spinner--${variant}`,
        isStatic && 'ts-spinner--static',
        className,
      )}
      {...rest}
    >
      {variant === 'dots' && (
        <>
          <span className="ts-spinner-dot" aria-hidden="true" />
          <span className="ts-spinner-dot" aria-hidden="true" />
          <span className="ts-spinner-dot" aria-hidden="true" />
        </>
      )}
      {variant === 'bars' && (
        <>
          <span className="ts-spinner-bar" aria-hidden="true" />
          <span className="ts-spinner-bar" aria-hidden="true" />
          <span className="ts-spinner-bar" aria-hidden="true" />
          <span className="ts-spinner-bar" aria-hidden="true" />
        </>
      )}
      <span className="ts-sr-only">{label}</span>
    </span>
  );
}
