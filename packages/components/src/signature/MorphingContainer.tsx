'use client';

import {
  useEffect,
  useState,
  type ComponentType,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { useMotionConfig } from '@tessera-ui/motion';
import { cx, isBrowser } from '@tessera-ui/utils';

type MotionDivComponent = ComponentType<Record<string, unknown>>;

export interface MorphingContainerProps extends HTMLAttributes<HTMLDivElement> {
  stateKey: string;
  shape?: 'rounded' | 'card' | 'expanded';
  disableMotion?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function MorphingContainer({
  stateKey,
  shape = 'card',
  disableMotion = false,
  className,
  children,
  ref,
  ...rest
}: MorphingContainerProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const staticMode = disableMotion || reducedMotion || !enabled;
  const [MotionDiv, setMotionDiv] = useState<MotionDivComponent | null>(null);

  useEffect(() => {
    if (staticMode || !isBrowser) return;
    let cancelled = false;
    void import('motion/react')
      .then((mod) => {
        if (!cancelled && mod?.motion?.div) {
          setMotionDiv(() => mod.motion.div as unknown as MotionDivComponent);
        }
      })
      .catch(() => {
        // Optional `motion` peer is absent: gracefully remain in CSS-first morph mode.
      });
    return () => {
      cancelled = true;
    };
  }, [staticMode]);

  if (staticMode || !MotionDiv) {
    return (
      <div
        ref={ref}
        data-morph-state={stateKey}
        data-shape={shape}
        data-motion-mode={staticMode ? 'static' : 'css'}
        className={cx('ts-morph-container', `ts-morph-container--${shape}`, className)}
        {...rest}
      >
        <div key={stateKey} className="ts-morph-container-inner">
          {children}
        </div>
      </div>
    );
  }

  return (
    <MotionDiv
      ref={ref}
      layout
      transition={{ type: 'spring', stiffness: 320, damping: 28, mass: 0.9 }}
      data-morph-state={stateKey}
      data-shape={shape}
      data-motion-mode="framer"
      className={cx('ts-morph-container', `ts-morph-container--${shape}`, className)}
      {...(rest as Record<string, unknown>)}
    >
      <MotionDiv
        key={stateKey}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </MotionDiv>
    </MotionDiv>
  );
}
