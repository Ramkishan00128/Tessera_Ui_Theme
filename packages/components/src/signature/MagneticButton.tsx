'use client';

import {
  useCallback,
  useRef,
  type ButtonHTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useMotionConfig, useSafeAnimationFrame } from '@tessera-ui/motion';
import { composeRefs, cx } from '@tessera-ui/utils';

export interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  strength?: number;
  maxOffsetPx?: number;
  disableMotion?: boolean;
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
}

export function MagneticButton({
  variant = 'primary',
  size = 'md',
  strength = 0.28,
  maxOffsetPx = 10,
  disableMotion = false,
  className,
  type = 'button',
  onPointerMove,
  onPointerLeave,
  children,
  ref,
  ...rest
}: MagneticButtonProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const motionSuppressed = disableMotion || reducedMotion || !enabled;
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const { schedule, cancel } = useSafeAnimationFrame();

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      onPointerMove?.(event);
      if (motionSuppressed || rest.disabled || !btnRef.current) return;
      const rect = btnRef.current.getBoundingClientRect();
      const dx = (event.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (event.clientY - (rect.top + rect.height / 2)) * strength;
      const clampedX = Math.max(-maxOffsetPx, Math.min(maxOffsetPx, dx));
      const clampedY = Math.max(-maxOffsetPx, Math.min(maxOffsetPx, dy));
      schedule(() => {
        const el = btnRef.current;
        if (!el) return;
        el.style.setProperty('--ts-mag-x', `${clampedX.toFixed(2)}px`);
        el.style.setProperty('--ts-mag-y', `${clampedY.toFixed(2)}px`);
      });
    },
    [maxOffsetPx, motionSuppressed, onPointerMove, rest.disabled, schedule, strength],
  );

  const handlePointerLeave = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      onPointerLeave?.(event);
      cancel();
      if (btnRef.current) {
        btnRef.current.style.setProperty('--ts-mag-x', '0px');
        btnRef.current.style.setProperty('--ts-mag-y', '0px');
      }
    },
    [cancel, onPointerLeave],
  );

  return (
    <button
      ref={composeRefs(ref, btnRef)}
      type={type}
      data-magnetic={!motionSuppressed ? 'true' : undefined}
      className={cx(
        'ts-button',
        `ts-button--${variant}`,
        `ts-button--${size}`,
        'ts-magnetic-button',
        className,
      )}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...rest}
    >
      <span className="ts-magnetic-button-label">{children}</span>
    </button>
  );
}
