'use client';

import { useId, type HTMLAttributes, type Ref } from 'react';
import { cx } from '@tessera-ui/utils';

export interface SparklineProps extends HTMLAttributes<SVGSVGElement> {
  data: readonly number[];
  variant?: 'line' | 'area' | 'bar';
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'info';
  width?: number;
  height?: number;
  ariaLabel?: string;
  ref?: Ref<SVGSVGElement>;
}

const TONE_COLOR_MAP: Record<NonNullable<SparklineProps['tone']>, string> = {
  accent: 'var(--ts-accent-solid)',
  success: 'var(--ts-success-solid)',
  warning: 'var(--ts-warning-solid)',
  danger: 'var(--ts-danger-solid)',
  info: 'var(--ts-info-solid)',
};

export function Sparkline({
  data,
  variant = 'area',
  tone = 'accent',
  width = 120,
  height = 36,
  ariaLabel = 'Trend sparkline',
  className,
  ref,
  ...rest
}: SparklineProps) {
  const uid = useId().replace(/:/g, '');
  const color = TONE_COLOR_MAP[tone];

  if (data.length === 0) {
    return (
      <svg
        ref={ref}
        role="img"
        aria-label={ariaLabel}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className={cx('ts-sparkline', className)}
        {...rest}
      />
    );
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pad = 3;
  const innerW = Math.max(10, width - pad * 2);
  const innerH = Math.max(10, height - pad * 2);

  if (variant === 'bar') {
    const barSlot = innerW / data.length;
    const barW = Math.max(2, barSlot - 2);
    return (
      <svg
        ref={ref}
        role="img"
        aria-label={ariaLabel}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className={cx('ts-sparkline', className)}
        {...rest}
      >
        {data.map((val, idx) => {
          const norm = (val - min) / span;
          const h = Math.max(3, norm * innerH);
          const x = pad + idx * barSlot;
          const y = pad + innerH - h;
          return <rect key={idx} x={x} y={y} width={barW} height={h} rx={1.5} fill={color} />;
        })}
      </svg>
    );
  }

  const points = data.map((val, idx) => {
    const x = data.length === 1 ? pad + innerW / 2 : pad + (idx / (data.length - 1)) * innerW;
    const y = pad + innerH - ((val - min) / span) * innerH;
    return { x, y };
  });

  const lineD = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(' ');
  const areaD = `${lineD} L ${points[points.length - 1]!.x.toFixed(2)} ${(height - pad).toFixed(2)} L ${points[0]!.x.toFixed(2)} ${(height - pad).toFixed(2)} Z`;

  return (
    <svg
      ref={ref}
      role="img"
      aria-label={ariaLabel}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={cx('ts-sparkline', className)}
      {...rest}
    >
      {variant === 'area' && (
        <>
          <defs>
            <linearGradient id={`${uid}-spark`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <path d={areaD} fill={`url(#${uid}-spark)`} />
        </>
      )}
      <path
        d={lineD}
        fill="none"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
