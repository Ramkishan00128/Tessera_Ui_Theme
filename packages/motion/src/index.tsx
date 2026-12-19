'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { useReducedMotion } from '@tessera-ui/hooks';
import { cx, isBrowser } from '@tessera-ui/utils';
import {
  COMPONENT_PRESETS,
  MOTION_EASINGS,
  MOTION_PRESETS,
  SIGNATURE_PRESETS,
  resolveMotionPreset,
  toFramerTransition,
  toMotionCssVars,
  type ComponentMotionPreset,
  type MotionEasingName,
  type MotionOverrideConfig,
  type MotionPresetConfig,
  type MotionPresetName,
  type MotionTrigger,
  type ResolvedMotionConfig,
  type SignatureMotionPreset,
} from './presets.ts';

export {
  COMPONENT_PRESETS,
  MOTION_EASINGS,
  MOTION_PRESETS,
  SIGNATURE_PRESETS,
  resolveMotionPreset,
  toFramerTransition,
  toMotionCssVars,
  type ComponentMotionPreset,
  type MotionEasingName,
  type MotionOverrideConfig,
  type MotionPresetConfig,
  type MotionPresetName,
  type MotionTrigger,
  type ResolvedMotionConfig,
  type SignatureMotionPreset,
};

export type ReducedMotionPolicy = 'user' | 'always' | 'never';

export interface MotionSlotProps extends HTMLAttributes<HTMLDivElement> {
  preset?: MotionPresetName;
  state?: 'open' | 'closing' | 'closed' | 'idle';
  disabled?: boolean;
  config?: MotionOverrideConfig;
  trigger?: MotionTrigger;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

export interface MotionAdapter {
  name: string;
  Provider?: ComponentType<{ children: ReactNode }>;
  Slot: ComponentType<MotionSlotProps>;
}

export interface MotionContextValue {
  adapter: MotionAdapter | null;
  reducedMotion: boolean;
  policy: ReducedMotionPolicy;
  enabled: boolean;
  defaultPreset: MotionPresetName;
  overrides: MotionOverrideConfig;
  resolvePreset: (
    preset?: MotionPresetName,
    localOverrides?: MotionOverrideConfig,
  ) => ResolvedMotionConfig;
}

const defaultResolvePreset = (
  preset: MotionPresetName = 'smooth',
  localOverrides?: MotionOverrideConfig,
) => resolveMotionPreset(preset, localOverrides);

const MotionContext = createContext<MotionContextValue>({
  adapter: null,
  reducedMotion: false,
  policy: 'user',
  enabled: true,
  defaultPreset: 'smooth',
  overrides: {},
  resolvePreset: defaultResolvePreset,
});

export interface TesseraMotionProviderProps {
  adapter?: MotionAdapter | null;
  reducedMotion?: ReducedMotionPolicy;
  /** Global master switch to disable all non-essential animations */
  enabled?: boolean;
  /** Default signature preset applied when components don't specify one */
  preset?: MotionPresetName;
  /** Global overrides for duration, delay, easing, stiffness, damping, trigger */
  config?: MotionOverrideConfig;
  children: ReactNode;
}

export function TesseraMotionProvider({
  adapter = null,
  reducedMotion: policy = 'user',
  enabled = true,
  preset: defaultPreset = 'smooth',
  config: overrides = {},
  children,
}: TesseraMotionProviderProps) {
  const osReduced = useReducedMotion();
  const reducedMotion = policy === 'always' ? true : policy === 'never' ? false : osReduced;

  const resolvePreset = useCallback(
    (presetName?: MotionPresetName, localOverrides?: MotionOverrideConfig) =>
      resolveMotionPreset(presetName ?? defaultPreset, localOverrides, {
        reducedMotion,
        disabled: !enabled,
        overrides,
      }),
    [defaultPreset, enabled, overrides, reducedMotion],
  );

  const value = useMemo<MotionContextValue>(
    () => ({
      adapter,
      reducedMotion,
      policy,
      enabled,
      defaultPreset,
      overrides,
      resolvePreset,
    }),
    [adapter, reducedMotion, policy, enabled, defaultPreset, overrides, resolvePreset],
  );

  const AdapterProvider = adapter?.Provider;
  const content = AdapterProvider ? <AdapterProvider>{children}</AdapterProvider> : children;

  return <MotionContext.Provider value={value}>{content}</MotionContext.Provider>;
}

export function useMotionConfig(): MotionContextValue {
  return useContext(MotionContext);
}

export function useMotionPreset(
  preset?: MotionPresetName,
  overrides?: MotionOverrideConfig,
): ResolvedMotionConfig {
  const ctx = useMotionConfig();
  return useMemo(() => ctx.resolvePreset(preset, overrides), [ctx, preset, overrides]);
}

/**
 * Tracks whether a component is still mounted and cancels pending rAF/timers on unmount.
 */
export function useSafeAnimationFrame() {
  const rafRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (rafRef.current !== null && isBrowser) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const schedule = useCallback((fn: () => void) => {
    if (!isBrowser || !mountedRef.current) return;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      if (mountedRef.current) {
        fn();
      }
    });
  }, []);

  const cancel = useCallback(() => {
    if (rafRef.current !== null && isBrowser) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  return { schedule, cancel, mountedRef };
}

/**
 * SSR-safe IntersectionObserver hook for scroll/in-view triggers.
 */
export function useInViewObserver<T extends Element>(
  options: {
    once?: boolean;
    threshold?: number;
    rootMargin?: string;
    disabled?: boolean;
  } = {},
) {
  const {
    once = true,
    threshold = 0.15,
    rootMargin = '0px 0px -40px 0px',
    disabled = false,
  } = options;
  const ref = useRef<T | null>(null);
  const canObserve = !disabled && isBrowser && typeof IntersectionObserver !== 'undefined';
  const [observedInView, setObservedInView] = useState(false);

  useEffect(() => {
    if (!canObserve) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setObservedInView(true);
            if (once) {
              observer.disconnect();
            }
          } else if (!once) {
            setObservedInView(false);
          }
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [canObserve, once, rootMargin, threshold]);

  return { ref, inView: !canObserve || observedInView };
}

export function MotionSlot({
  preset,
  state = 'idle',
  disabled = false,
  config,
  trigger,
  className,
  style,
  children,
  ref,
  ...rest
}: MotionSlotProps) {
  const ctx = useMotionConfig();
  const resolved = ctx.resolvePreset(preset ?? ctx.defaultPreset, {
    ...config,
    trigger: trigger ?? config?.trigger,
    disabled: disabled || config?.disabled,
  });

  if (ctx.adapter && !resolved.reducedMotion && !resolved.disabled) {
    const AdapterSlot = ctx.adapter.Slot;
    return (
      <AdapterSlot
        ref={ref}
        preset={resolved.id}
        state={state}
        disabled={resolved.disabled}
        config={config}
        trigger={resolved.trigger}
        className={className}
        style={style}
        {...rest}
      >
        {children}
      </AdapterSlot>
    );
  }

  const cssVars = toMotionCssVars(resolved);
  const isSuppressed = resolved.disabled || resolved.reducedMotion;

  return (
    <div
      ref={ref}
      data-motion-preset={isSuppressed ? undefined : resolved.id}
      data-state={state}
      data-motion-reduced={resolved.reducedMotion ? 'true' : undefined}
      data-motion-disabled={resolved.disabled ? 'true' : undefined}
      className={cx('ts-motion-slot', className)}
      style={{ ...cssVars, ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}

export {
  ScrollReveal,
  Parallax,
  StaggerGroup,
  StaggerItem,
  SectionTransition,
  ScrollProgress,
  type ScrollRevealProps,
  type ParallaxProps,
  type StaggerGroupProps,
  type StaggerItemProps,
  type SectionTransitionProps,
  type ScrollProgressProps,
} from './scroll.tsx';

export {
  AnimatedGradient,
  AnimatedBorder,
  ParticleBurst,
  SvgPathDraw,
  TextReveal,
  CursorFollower,
  type AnimatedGradientProps,
  type AnimatedBorderProps,
  type ParticleBurstProps,
  type SvgPathDrawProps,
  type TextRevealProps,
  type CursorFollowerProps,
} from './effects.tsx';
