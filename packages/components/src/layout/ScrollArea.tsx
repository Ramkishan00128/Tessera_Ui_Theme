import { type CSSProperties, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { cx } from '@tessera-ui/utils';

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'vertical' | 'horizontal' | 'both';
  scrollbars?: 'auto' | 'always' | 'hover';
  maxHeight?: number | string;
  maxWidth?: number | string;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function ScrollArea({
  orientation = 'vertical',
  scrollbars = 'auto',
  maxHeight,
  maxWidth,
  className,
  style,
  children,
  ref,
  ...rest
}: ScrollAreaProps) {
  const viewportStyle: CSSProperties = {
    maxHeight,
    maxWidth,
    ...style,
  };

  return (
    <div
      ref={ref}
      tabIndex={0}
      role="region"
      aria-label={rest['aria-label'] ?? 'Scrollable region'}
      data-orientation={orientation}
      className={cx(
        'ts-scroll-area',
        `ts-scroll-area--${orientation}`,
        `ts-scroll-area--bars-${scrollbars}`,
        className,
      )}
      style={viewportStyle}
      {...rest}
    >
      {children}
    </div>
  );
}
