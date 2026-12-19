'use client';

import {
  useCallback,
  useRef,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useMotionConfig, useSafeAnimationFrame } from '@tessera-ui/motion';
import { composeRefs, cx } from '@tessera-ui/utils';

export type InteractiveBackgroundVariant = 'grid' | 'dots' | 'aurora';

export interface InteractiveBackgroundProps extends HTMLAttributes<HTMLDivElement> {
  variant?: InteractiveBackgroundVariant;
  disableMotion?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function InteractiveBackground({
  variant = 'grid',
  disableMotion = false,
  className,
  onPointerMove,
  onPointerLeave,
  children,
  ref,
  ...rest
}: InteractiveBackgroundProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const motionSuppressed = disableMotion || reducedMotion || !enabled;
  const bgRef = useRef<HTMLDivElement | null>(null);
  const { schedule, cancel } = useSafeAnimationFrame();

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(event);
      if (motionSuppressed || !bgRef.current) return;
      const rect = bgRef.current.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      const y = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 100;
      schedule(() => {
        const el = bgRef.current;
        if (!el) return;
        el.style.setProperty('--ts-bg-px', `${x.toFixed(1)}%`);
        el.style.setProperty('--ts-bg-py', `${y.toFixed(1)}%`);
      });
    },
    [motionSuppressed, onPointerMove, schedule],
  );

  const handlePointerLeave = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(event);
      cancel();
      if (bgRef.current) {
        bgRef.current.style.setProperty('--ts-bg-px', '50%');
        bgRef.current.style.setProperty('--ts-bg-py', '50%');
      }
    },
    [cancel, onPointerLeave],
  );

  return (
    <div
      ref={composeRefs(ref, bgRef)}
      data-variant={variant}
      data-motion-reduced={motionSuppressed ? 'true' : undefined}
      className={cx('ts-interactive-bg', `ts-interactive-bg--${variant}`, className)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...rest}
    >
      <div className="ts-interactive-bg-pattern" aria-hidden="true" />
      {!motionSuppressed && <div className="ts-interactive-bg-aura" aria-hidden="true" />}
      <div className="ts-interactive-bg-content">{children}</div>
    </div>
  );
}
