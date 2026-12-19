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

export interface InteractiveGlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  sheen?: boolean;
  elevation?: 'subtle' | 'raised' | 'floating';
  disableMotion?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function InteractiveGlassPanel({
  sheen = true,
  elevation = 'raised',
  disableMotion = false,
  className,
  onPointerMove,
  onPointerLeave,
  children,
  ref,
  ...rest
}: InteractiveGlassPanelProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const motionSuppressed = disableMotion || reducedMotion || !enabled;
  const panelRef = useRef<HTMLDivElement | null>(null);
  const { schedule, cancel } = useSafeAnimationFrame();

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(event);
      if (!sheen || motionSuppressed || !panelRef.current) return;
      const rect = panelRef.current.getBoundingClientRect();
      const px = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      const py = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 100;
      schedule(() => {
        const el = panelRef.current;
        if (!el) return;
        el.style.setProperty('--ts-glass-px', `${px.toFixed(1)}%`);
        el.style.setProperty('--ts-glass-py', `${py.toFixed(1)}%`);
        el.style.setProperty('--ts-glass-active', '1');
      });
    },
    [motionSuppressed, onPointerMove, schedule, sheen],
  );

  const handlePointerLeave = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(event);
      cancel();
      if (panelRef.current) {
        panelRef.current.style.setProperty('--ts-glass-active', '0');
      }
    },
    [cancel, onPointerLeave],
  );

  return (
    <div
      ref={composeRefs(ref, panelRef)}
      className={cx('ts-glass-panel', `ts-glass-panel--${elevation}`, className)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...rest}
    >
      {sheen && !motionSuppressed && <div className="ts-glass-panel-sheen" aria-hidden="true" />}
      <div className="ts-glass-panel-body">{children}</div>
    </div>
  );
}
