import { type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { cx } from '@tessera-ui/utils';

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  direction?: 'vertical' | 'horizontal';
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
  wrap?: boolean;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

const GAP_MAP = {
  none: '0px',
  xs: '0.25rem',
  sm: '0.5rem',
  md: '0.75rem',
  lg: '1.25rem',
  xl: '2rem',
} as const;

export function Stack({
  direction = 'vertical',
  gap = 'md',
  align,
  justify,
  wrap = false,
  className,
  style,
  children,
  ref,
  ...rest
}: StackProps) {
  return (
    <div
      ref={ref}
      className={cx(
        'ts-stack',
        direction === 'horizontal' && 'ts-stack--horizontal',
        wrap && 'ts-stack--wrap',
        align && `ts-align--${align}`,
        justify && `ts-justify--${justify}`,
        className,
      )}
      style={{
        ['--ts-stack-gap' as string]: GAP_MAP[gap],
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export function HStack(props: Omit<StackProps, 'direction'>) {
  return <Stack direction="horizontal" {...props} />;
}

export function VStack(props: Omit<StackProps, 'direction'>) {
  return <Stack direction="vertical" {...props} />;
}

export function Box({
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={cx('ts-box', className)} {...rest}>
      {children}
    </div>
  );
}
