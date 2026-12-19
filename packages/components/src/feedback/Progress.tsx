'use client';

import { type HTMLAttributes, type Ref } from 'react';
import { useMotionConfig } from '@tessera-ui/motion';
import { cx } from '@tessera-ui/utils';

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  indeterminate?: boolean;
  variant?: 'bar' | 'ring' | 'segmented';
  size?: 'sm' | 'md' | 'lg';
  tone?: 'accent' | 'success' | 'warning' | 'danger';
  segments?: number;
  label?: string;
  showValue?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export function Progress({
  value = 0,
  max = 100,
  indeterminate = false,
  variant = 'bar',
  size = 'md',
  tone = 'accent',
  segments = 5,
  label,
  showValue = false,
  className,
  ref,
  ...rest
}: ProgressProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const isStatic = reducedMotion || !enabled;

  const safeMax = Math.max(1, max);
  const clamped = Math.max(0, Math.min(safeMax, value));
  const percent = Math.round((clamped / safeMax) * 100);

  if (variant === 'ring') {
    const dim = size === 'sm' ? 32 : size === 'lg' ? 56 : 44;
    const strokeWidth = size === 'sm' ? 3 : size === 'lg' ? 5 : 4;
    const radius = (dim - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = indeterminate ? circumference * 0.65 : circumference * (1 - percent / 100);

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-label={label ?? 'Progress'}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={indeterminate ? undefined : clamped}
        data-motion-reduced={isStatic ? 'true' : undefined}
        className={cx(
          'ts-progress-ring',
          `ts-progress--${tone}`,
          indeterminate && !isStatic && 'ts-progress-ring--indeterminate',
          className,
        )}
        style={{ width: dim, height: dim }}
        {...rest}
      >
        <svg width={dim} height={dim} viewBox={`0 0 ${dim} ${dim}`} aria-hidden="true">
          <circle
            className="ts-progress-ring-track"
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <circle
            className="ts-progress-ring-fill"
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        {showValue && !indeterminate && (
          <span className="ts-progress-ring-value ts-text--numeric">{percent}%</span>
        )}
      </div>
    );
  }

  if (variant === 'segmented') {
    const count = Math.max(2, Math.min(12, segments));
    const filledCount = Math.round((percent / 100) * count);
    return (
      <div
        ref={ref}
        role="progressbar"
        aria-label={label ?? 'Progress'}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        className={cx(
          'ts-progress-wrap',
          `ts-progress--${size}`,
          `ts-progress--${tone}`,
          className,
        )}
        {...rest}
      >
        {(label || showValue) && (
          <div className="ts-progress-header">
            {label && <span className="ts-progress-label">{label}</span>}
            {showValue && <span className="ts-progress-value ts-text--numeric">{percent}%</span>}
          </div>
        )}
        <div className="ts-progress-segments">
          {Array.from({ length: count }, (_, idx) => (
            <span
              key={idx}
              className={cx(
                'ts-progress-segment',
                idx < filledCount && 'ts-progress-segment--filled',
              )}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      role="progressbar"
      aria-label={label ?? 'Progress'}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={indeterminate ? undefined : clamped}
      data-motion-reduced={isStatic ? 'true' : undefined}
      className={cx('ts-progress-wrap', `ts-progress--${size}`, `ts-progress--${tone}`, className)}
      {...rest}
    >
      {(label || showValue) && (
        <div className="ts-progress-header">
          {label && <span className="ts-progress-label">{label}</span>}
          {showValue && !indeterminate && (
            <span className="ts-progress-value ts-text--numeric">{percent}%</span>
          )}
        </div>
      )}
      <div className="ts-progress-track">
        <div
          className={cx('ts-progress-fill', indeterminate && 'ts-progress-fill--indeterminate')}
          style={indeterminate ? undefined : { transform: `scaleX(${(percent / 100).toFixed(4)})` }}
        />
      </div>
    </div>
  );
}
