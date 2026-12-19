import { type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { cx } from '@tessera-ui/utils';

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  centered?: boolean;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

export function Container({
  size = 'xl',
  padding = 'md',
  centered = true,
  className,
  children,
  ref,
  ...rest
}: ContainerProps) {
  return (
    <div
      ref={ref}
      className={cx(
        'ts-container',
        `ts-container--${size}`,
        `ts-container--pad-${padding}`,
        centered && 'ts-container--centered',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
