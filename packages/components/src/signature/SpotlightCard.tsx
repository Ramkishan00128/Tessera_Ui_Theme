'use client';

import {
  useCallback,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useMotionConfig, useSafeAnimationFrame } from '@tessera-ui/motion';
import { composeRefs, cx } from '@tessera-ui/utils';

export interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  radius?: number;
  intensity?: 'subtle' | 'medium' | 'strong';
  surface?: 'default' | 'elevated' | 'muted';
  disableMotion?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function SpotlightCard({
  radius = 280,
  intensity = 'medium',
  surface = 'default',
  disableMotion = false,
  className,
  style,
  onPointerMove,
  onPointerLeave,
  children,
  ref,
  ...rest
}: SpotlightCardProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const motionSuppressed = disableMotion || reducedMotion || !enabled;
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { schedule, cancel } = useSafeAnimationFrame();

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(event);
      if (motionSuppressed || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      schedule(() => {
        const el = cardRef.current;
        if (!el) return;
        el.style.setProperty('--ts-spotlight-x', `${x.toFixed(1)}px`);
        el.style.setProperty('--ts-spotlight-y', `${y.toFixed(1)}px`);
        el.style.setProperty('--ts-spotlight-opacity', '1');
      });
    },
    [motionSuppressed, onPointerMove, schedule],
  );

  const handlePointerLeave = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(event);
      cancel();
      if (cardRef.current) {
        cardRef.current.style.setProperty('--ts-spotlight-opacity', '0');
      }
    },
    [cancel, onPointerLeave],
  );

  const mergedStyle: CSSProperties = {
    '--ts-spotlight-radius': `${radius}px`,
    ...style,
  } as CSSProperties;

  return (
    <div
      ref={composeRefs(ref, cardRef)}
      data-intensity={intensity}
      data-motion-reduced={motionSuppressed ? 'true' : undefined}
      className={cx(
        'ts-spotlight-card',
        `ts-spotlight-card--${surface}`,
        `ts-spotlight-card--${intensity}`,
        className,
      )}
      style={mergedStyle}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...rest}
    >
      {!motionSuppressed && <div className="ts-spotlight-card-glow" aria-hidden="true" />}
      <div className="ts-spotlight-card-inner">{children}</div>
    </div>
  );
}
