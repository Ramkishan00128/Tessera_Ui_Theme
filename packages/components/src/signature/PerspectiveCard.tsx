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

export interface PerspectiveCardProps extends HTMLAttributes<HTMLDivElement> {
  maxTiltDeg?: number;
  perspectivePx?: number;
  disableMotion?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function PerspectiveCard({
  maxTiltDeg = 10,
  perspectivePx = 1000,
  disableMotion = false,
  className,
  style,
  onPointerMove,
  onPointerLeave,
  children,
  ref,
  ...rest
}: PerspectiveCardProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const motionSuppressed = disableMotion || reducedMotion || !enabled;
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { schedule, cancel } = useSafeAnimationFrame();

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(event);
      if (motionSuppressed || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      const rotY = nx * 2 * maxTiltDeg;
      const rotX = -ny * 2 * maxTiltDeg;

      schedule(() => {
        const el = cardRef.current;
        if (!el) return;
        el.style.setProperty('--ts-pcard-rx', `${rotX.toFixed(2)}deg`);
        el.style.setProperty('--ts-pcard-ry', `${rotY.toFixed(2)}deg`);
        el.style.setProperty('--ts-pcard-nx', nx.toFixed(3));
        el.style.setProperty('--ts-pcard-ny', ny.toFixed(3));
      });
    },
    [maxTiltDeg, motionSuppressed, onPointerMove, schedule],
  );

  const handlePointerLeave = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(event);
      cancel();
      if (cardRef.current) {
        cardRef.current.style.setProperty('--ts-pcard-rx', '0deg');
        cardRef.current.style.setProperty('--ts-pcard-ry', '0deg');
        cardRef.current.style.setProperty('--ts-pcard-nx', '0');
        cardRef.current.style.setProperty('--ts-pcard-ny', '0');
      }
    },
    [cancel, onPointerLeave],
  );

  return (
    <div
      ref={composeRefs(ref, cardRef)}
      data-motion-reduced={motionSuppressed ? 'true' : undefined}
      className={cx('ts-perspective-card', className)}
      style={
        {
          '--ts-pcard-perspective': `${perspectivePx}px`,
          ...style,
        } as CSSProperties
      }
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...rest}
    >
      <div className="ts-perspective-card-stage">{children}</div>
    </div>
  );
}

export interface PerspectiveLayerProps extends HTMLAttributes<HTMLDivElement> {
  depth?: number;
  children: ReactNode;
}

export function PerspectiveLayer({
  depth = 18,
  className,
  style,
  children,
  ...rest
}: PerspectiveLayerProps) {
  return (
    <div
      className={cx('ts-perspective-layer', className)}
      style={{ '--ts-layer-depth': `${depth}px`, ...style } as CSSProperties}
      {...rest}
    >
      {children}
    </div>
  );
}
