import { type CSSProperties, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { cx } from '@tessera-ui/utils';

export interface AspectRatioProps extends HTMLAttributes<HTMLDivElement> {
  ratio?: number;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function AspectRatio({
  ratio = 16 / 9,
  className,
  style,
  children,
  ref,
  ...rest
}: AspectRatioProps) {
  const aspectStyle: CSSProperties = {
    aspectRatio: String(ratio),
    ...style,
  };

  return (
    <div ref={ref} className={cx('ts-aspect-ratio', className)} style={aspectStyle} {...rest}>
      <div className="ts-aspect-ratio-inner">{children}</div>
    </div>
  );
}
