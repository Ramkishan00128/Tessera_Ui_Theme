import { type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { cx } from '@tessera-ui/utils';

export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
  decorative?: boolean;
  variant?: 'solid' | 'dashed' | 'subtle';
  label?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

export function Separator({
  orientation = 'horizontal',
  decorative = true,
  variant = 'solid',
  label,
  className,
  ref,
  ...rest
}: SeparatorProps) {
  if (label && orientation === 'horizontal') {
    return (
      <div
        ref={ref}
        role={decorative ? 'none' : 'separator'}
        aria-orientation={decorative ? undefined : orientation}
        className={cx('ts-separator-labeled', `ts-separator--${variant}`, className)}
        {...rest}
      >
        <span className="ts-separator-line" aria-hidden="true" />
        <span className="ts-separator-label">{label}</span>
        <span className="ts-separator-line" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div
      ref={ref}
      role={decorative ? 'none' : 'separator'}
      aria-orientation={decorative ? undefined : orientation}
      data-orientation={orientation}
      className={cx(
        'ts-separator',
        `ts-separator--${orientation}`,
        `ts-separator--${variant}`,
        className,
      )}
      {...rest}
    />
  );
}
