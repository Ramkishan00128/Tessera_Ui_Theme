'use client';

import { type ReactNode } from 'react';
import { LazyMotion, m } from 'motion/react';
import {
  useMotionConfig,
  toFramerTransition,
  type MotionAdapter,
  type MotionPresetName,
  type MotionSlotProps,
} from './index.tsx';

const loadDomAnimation = () =>
  import('motion/react')
    .then((mod) => mod.domAnimation)
    .catch((err: unknown) => {
      throw new Error(
        '[Tessera UI] Optional peer dependency "motion" is required for @tessera-ui/motion/framer. Install it with: npm install motion',
        { cause: err },
      );
    });

function FramerProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadDomAnimation} strict>
      {children}
    </LazyMotion>
  );
}

function getSlotTargets(
  preset: MotionPresetName,
  state: MotionSlotProps['state'],
  offsetY: number,
  initialScale: number,
) {
  if (preset === 'tactilePress') {
    return {
      initial: false as const,
      animate: undefined,
      whileTap: { scale: 0.975 },
    };
  }

  if (preset === 'dialogOverlay') {
    return {
      initial: { opacity: 0 },
      animate: state === 'closing' ? { opacity: 0 } : { opacity: 1 },
      whileTap: undefined,
    };
  }

  if (preset === 'dialogContent' || preset === 'popoverOrigin') {
    return {
      initial: { opacity: 0, scale: initialScale, y: offsetY },
      animate:
        state === 'closing'
          ? { opacity: 0, scale: initialScale, y: Math.round(offsetY * 0.6) }
          : { opacity: 1, scale: 1, y: 0 },
      whileTap: undefined,
    };
  }

  if (preset === 'drawerSlide' || preset === 'toastSlide') {
    return {
      initial: { opacity: 0, x: 24 },
      animate: state === 'closing' ? { opacity: 0, x: 24 } : { opacity: 1, x: 0 },
      whileTap: undefined,
    };
  }

  if (preset === 'instant') {
    return {
      initial: false as const,
      animate: { opacity: state === 'closing' ? 0 : 1 },
      whileTap: undefined,
    };
  }

  return {
    initial: { opacity: 0, y: offsetY, scale: initialScale },
    animate:
      state === 'closing'
        ? { opacity: 0, y: Math.round(offsetY * 0.5), scale: initialScale }
        : { opacity: 1, y: 0, scale: 1 },
    whileTap: undefined,
  };
}

function FramerMotionSlot({
  preset = 'smooth',
  state = 'idle',
  config,
  trigger: _trigger,
  disabled: _disabled,
  className,
  style,
  children,
  ref,
  ...rest
}: MotionSlotProps) {
  const ctx = useMotionConfig();
  const resolved = ctx.resolvePreset(preset, config);
  const transition = toFramerTransition(resolved);
  const targets = getSlotTargets(resolved.id, state, resolved.offsetY, resolved.initialScale);

  return (
    <m.div
      ref={ref}
      data-motion-adapter="framer"
      data-motion-preset={resolved.id}
      data-state={state}
      className={className}
      style={style}
      initial={targets.initial}
      animate={targets.animate}
      whileTap={targets.whileTap}
      transition={transition}
      {...(rest as Record<string, unknown>)}
    >
      {children}
    </m.div>
  );
}

export const framerAdapter: MotionAdapter = {
  name: 'framer',
  Provider: FramerProvider,
  Slot: FramerMotionSlot,
};
