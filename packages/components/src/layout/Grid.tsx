import { type CSSProperties, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { cx } from '@tessera-ui/utils';

export interface ResponsiveColumns {
  base?: number;
  sm?: number;
  md?: number;
  lg?: number;
}

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  columns?: number | ResponsiveColumns;
  minChildWidth?: string;
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  align?: 'start' | 'center' | 'end' | 'stretch';
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

const GAP_MAP = {
  none: '0px',
  xs: '0.25rem',
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem',
} as const;

export function Grid({
  columns = 3,
  minChildWidth,
  gap = 'md',
  align = 'stretch',
  className,
  style,
  children,
  ref,
  ...rest
}: GridProps) {
  const responsiveVars: CSSProperties = minChildWidth
    ? ({
        '--ts-grid-template': `repeat(auto-fit, minmax(min(${minChildWidth}, 100%), 1fr))`,
        '--ts-grid-gap': GAP_MAP[gap],
      } as CSSProperties)
    : typeof columns === 'number'
      ? ({
          '--ts-grid-cols-base': String(columns),
          '--ts-grid-cols-sm': String(columns),
          '--ts-grid-cols-md': String(columns),
          '--ts-grid-cols-lg': String(columns),
          '--ts-grid-gap': GAP_MAP[gap],
        } as CSSProperties)
      : ({
          '--ts-grid-cols-base': String(columns.base ?? 1),
          '--ts-grid-cols-sm': String(columns.sm ?? columns.base ?? 1),
          '--ts-grid-cols-md': String(columns.md ?? columns.sm ?? columns.base ?? 2),
          '--ts-grid-cols-lg': String(columns.lg ?? columns.md ?? columns.sm ?? columns.base ?? 3),
          '--ts-grid-gap': GAP_MAP[gap],
        } as CSSProperties);

  return (
    <div
      ref={ref}
      className={cx(
        'ts-grid',
        minChildWidth ? 'ts-grid--auto' : 'ts-grid--responsive',
        `ts-align--${align}`,
        className,
      )}
      style={{ ...responsiveVars, ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface GridItemProps extends HTMLAttributes<HTMLDivElement> {
  colSpan?: number | 'full';
  rowSpan?: number;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

export function GridItem({
  colSpan,
  rowSpan,
  className,
  style,
  children,
  ref,
  ...rest
}: GridItemProps) {
  const itemStyle: CSSProperties = {
    ...(colSpan === 'full'
      ? { gridColumn: '1 / -1' }
      : typeof colSpan === 'number'
        ? { gridColumn: `span ${colSpan} / span ${colSpan}` }
        : undefined),
    ...(typeof rowSpan === 'number' ? { gridRow: `span ${rowSpan} / span ${rowSpan}` } : undefined),
    ...style,
  };

  return (
    <div ref={ref} className={cx('ts-grid-item', className)} style={itemStyle} {...rest}>
      {children}
    </div>
  );
}
