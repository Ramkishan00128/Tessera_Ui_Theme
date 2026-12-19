'use client';

import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from 'react';
import { useMotionConfig } from '@tessera-ui/motion';
import { cx } from '@tessera-ui/utils';

export interface AnimatedGradientBorderProps extends HTMLAttributes<HTMLDivElement> {
  thickness?: number;
  speed?: 'slow' | 'normal' | 'fast';
  paused?: boolean;
  tone?: 'accent' | 'spectrum' | 'semantic';
  disableMotion?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function AnimatedGradientBorder({
  thickness = 1.5,
  speed = 'normal',
  paused = false,
  tone = 'accent',
  disableMotion = false,
  className,
  style,
  children,
  ref,
  ...rest
}: AnimatedGradientBorderProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const staticMode = disableMotion || paused || reducedMotion || !enabled;

  const durationMs = speed === 'fast' ? 2400 : speed === 'slow' ? 7200 : 4400;

  return (
    <div
      ref={ref}
      data-paused={staticMode ? 'true' : undefined}
      className={cx(
        'ts-animated-border',
        `ts-animated-border--${tone}`,
        staticMode && 'ts-animated-border--static',
        className,
      )}
      style={
        {
          '--ts-grad-border-width': `${thickness}px`,
          '--ts-grad-border-duration': `${durationMs}ms`,
          ...style,
        } as CSSProperties
      }
      {...rest}
    >
      <div className="ts-animated-border-content">{children}</div>
    </div>
  );
}
