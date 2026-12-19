'use client';

import { type CSSProperties, type HTMLAttributes, type Ref } from 'react';
import { useMotionConfig } from '@tessera-ui/motion';
import { cx } from '@tessera-ui/utils';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'rect' | 'rounded' | 'circle' | 'text';
  animation?: 'shimmer' | 'pulse' | 'none';
  width?: number | string;
  height?: number | string;
  ref?: Ref<HTMLDivElement>;
}

export function Skeleton({
  variant = 'rounded',
  animation = 'shimmer',
  width,
  height,
  className,
  style,
  ref,
  ...rest
}: SkeletonProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const effectiveAnimation = reducedMotion || !enabled ? 'none' : animation;

  const computedStyle: CSSProperties = {
    width,
    height,
    ...style,
  };

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-motion-reduced={reducedMotion || !enabled ? 'true' : undefined}
      className={cx(
        'ts-skeleton',
        `ts-skeleton--${variant}`,
        effectiveAnimation !== 'none' && `ts-skeleton--${effectiveAnimation}`,
        className,
      )}
      style={computedStyle}
      {...rest}
    />
  );
}

export interface SkeletonTextProps extends HTMLAttributes<HTMLDivElement> {
  lines?: number;
  animation?: 'shimmer' | 'pulse' | 'none';
  ref?: Ref<HTMLDivElement>;
}

export function SkeletonText({
  lines = 3,
  animation = 'shimmer',
  className,
  ref,
  ...rest
}: SkeletonTextProps) {
  return (
    <div ref={ref} aria-hidden="true" className={cx('ts-skeleton-text', className)} {...rest}>
      {Array.from({ length: Math.max(1, lines) }, (_, idx) => (
        <Skeleton
          key={idx}
          variant="text"
          animation={animation}
          width={idx === lines - 1 && lines > 1 ? '68%' : '100%'}
        />
      ))}
    </div>
  );
}

export function SkeletonCircle({
  size = 40,
  animation = 'shimmer',
  ...rest
}: Omit<SkeletonProps, 'variant' | 'width' | 'height'> & { size?: number | string }) {
  return <Skeleton variant="circle" width={size} height={size} animation={animation} {...rest} />;
}

export function SkeletonCard({
  lines = 2,
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { lines?: number }) {
  return (
    <div aria-hidden="true" className={cx('ts-card ts-skeleton-card', className)} {...rest}>
      <div className="ts-skeleton-card-head">
        <SkeletonCircle size={36} />
        <div className="ts-skeleton-card-meta">
          <Skeleton variant="text" width="48%" />
          <Skeleton variant="text" width="32%" height="0.65rem" />
        </div>
      </div>
      <SkeletonText lines={lines} />
    </div>
  );
}
