import { type CSSProperties, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { cx } from '@tessera-ui/utils';

export interface FlexProps extends HTMLAttributes<HTMLDivElement> {
  direction?: 'row' | 'row-reverse' | 'column' | 'column-reverse';
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  wrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  inline?: boolean;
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

export function Flex({
  direction = 'row',
  align = 'stretch',
  justify = 'start',
  wrap = 'nowrap',
  gap = 'md',
  inline = false,
  className,
  style,
  children,
  ref,
  ...rest
}: FlexProps) {
  const flexStyle: CSSProperties = {
    ['--ts-flex-gap' as string]: GAP_MAP[gap],
    ...style,
  };

  return (
    <div
      ref={ref}
      className={cx(
        inline ? 'ts-inline-flex' : 'ts-flex',
        `ts-flex-dir--${direction}`,
        `ts-align--${align}`,
        `ts-justify--${justify}`,
        `ts-flex-wrap--${wrap}`,
        className,
      )}
      style={flexStyle}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Spacer({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={cx('ts-spacer', className)} {...rest} />;
}
