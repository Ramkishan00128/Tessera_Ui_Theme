export type SignatureMotionPreset =
  'instant' | 'subtle' | 'smooth' | 'expressive' | 'spring' | 'cinematic';

export type ComponentMotionPreset =
  | 'tactilePress'
  | 'dialogOverlay'
  | 'dialogContent'
  | 'popoverOrigin'
  | 'drawerSlide'
  | 'tabIndicator'
  | 'toastSlide'
  | 'accordionExpand';

export type MotionPresetName = SignatureMotionPreset | ComponentMotionPreset;

export type MotionTrigger = 'mount' | 'hover' | 'press' | 'focus' | 'inView' | 'scroll' | 'manual';

export type MotionEasingName =
  'linear' | 'easeOut' | 'easeInOut' | 'expoOut' | 'snappySpring' | 'gentleSpring' | 'cinematic';

export interface MotionPresetConfig {
  id: MotionPresetName;
  label: string;
  description: string;
  /** Duration in milliseconds */
  duration: number;
  /** Delay in milliseconds */
  delay: number;
  /** Easing curve identifier */
  easing: MotionEasingName;
  /** CSS cubic-bezier / linear() function */
  cssEasing: string;
  /** Framer Motion cubic-bezier tuple */
  bezier: [number, number, number, number];
  /** Physics mode vs timed bezier */
  physics: 'spring' | 'tween';
  /** Spring stiffness (when physics === 'spring') */
  stiffness: number;
  /** Spring damping (when physics === 'spring') */
  damping: number;
  /** Spring mass */
  mass: number;
  /** Default trigger */
  trigger: MotionTrigger;
  /** Default entrance offset in px */
  offsetY: number;
  /** Default entrance scale */
  initialScale: number;
}

export interface MotionOverrideConfig {
  duration?: number;
  delay?: number;
  easing?: MotionEasingName;
  stiffness?: number;
  damping?: number;
  mass?: number;
  physics?: 'spring' | 'tween';
  reducedMotion?: boolean;
  trigger?: MotionTrigger;
  disabled?: boolean;
}

export const MOTION_EASINGS: Record<
  MotionEasingName,
  { label: string; css: string; bezier: [number, number, number, number] }
> = {
  linear: {
    label: 'Linear',
    css: 'linear',
    bezier: [0, 0, 1, 1],
  },
  easeOut: {
    label: 'Ease Out',
    css: 'cubic-bezier(0.22, 1, 0.36, 1)',
    bezier: [0.22, 1, 0.36, 1],
  },
  easeInOut: {
    label: 'Ease In-Out',
    css: 'cubic-bezier(0.4, 0, 0.2, 1)',
    bezier: [0.4, 0, 0.2, 1],
  },
  expoOut: {
    label: 'Expo Out',
    css: 'cubic-bezier(0.16, 1, 0.3, 1)',
    bezier: [0.16, 1, 0.3, 1],
  },
  snappySpring: {
    label: 'Snappy Spring',
    css: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    bezier: [0.2, 0.8, 0.2, 1],
  },
  gentleSpring: {
    label: 'Gentle Spring',
    css: 'cubic-bezier(0.16, 1, 0.3, 1)',
    bezier: [0.16, 1, 0.3, 1],
  },
  cinematic: {
    label: 'Cinematic',
    css: 'cubic-bezier(0.22, 1, 0.36, 1)',
    bezier: [0.22, 1, 0.36, 1],
  },
};

export const SIGNATURE_PRESETS: Record<SignatureMotionPreset, MotionPresetConfig> = {
  instant: {
    id: 'instant',
    label: 'Instant',
    description: 'Zero-latency state swap for high-frequency controls and reduced-motion parity.',
    duration: 0,
    delay: 0,
    easing: 'linear',
    cssEasing: MOTION_EASINGS.linear.css,
    bezier: MOTION_EASINGS.linear.bezier,
    physics: 'tween',
    stiffness: 900,
    damping: 60,
    mass: 0.5,
    trigger: 'mount',
    offsetY: 0,
    initialScale: 1,
  },
  subtle: {
    id: 'subtle',
    label: 'Subtle',
    description: 'Quiet 140ms micro-feedback that stays out of the way in dense toolbars.',
    duration: 140,
    delay: 0,
    easing: 'easeOut',
    cssEasing: MOTION_EASINGS.easeOut.css,
    bezier: MOTION_EASINGS.easeOut.bezier,
    physics: 'tween',
    stiffness: 520,
    damping: 38,
    mass: 0.8,
    trigger: 'mount',
    offsetY: 4,
    initialScale: 0.99,
  },
  smooth: {
    id: 'smooth',
    label: 'Smooth',
    description: 'Balanced expo-out settle for cards, popovers, and structured navigation.',
    duration: 240,
    delay: 0,
    easing: 'expoOut',
    cssEasing: MOTION_EASINGS.expoOut.css,
    bezier: MOTION_EASINGS.expoOut.bezier,
    physics: 'tween',
    stiffness: 380,
    damping: 32,
    mass: 1,
    trigger: 'mount',
    offsetY: 8,
    initialScale: 0.97,
  },
  expressive: {
    id: 'expressive',
    label: 'Expressive',
    description: 'Confident tactile overshoot with crisp directional momentum.',
    duration: 340,
    delay: 0,
    easing: 'snappySpring',
    cssEasing: MOTION_EASINGS.snappySpring.css,
    bezier: MOTION_EASINGS.snappySpring.bezier,
    physics: 'spring',
    stiffness: 440,
    damping: 22,
    mass: 0.95,
    trigger: 'mount',
    offsetY: 14,
    initialScale: 0.94,
  },
  spring: {
    id: 'spring',
    label: 'Spring',
    description: 'Physically grounded interruptible spring for direct manipulation and layoutId.',
    duration: 300,
    delay: 0,
    easing: 'gentleSpring',
    cssEasing: MOTION_EASINGS.gentleSpring.css,
    bezier: MOTION_EASINGS.gentleSpring.bezier,
    physics: 'spring',
    stiffness: 360,
    damping: 26,
    mass: 1,
    trigger: 'mount',
    offsetY: 10,
    initialScale: 0.96,
  },
  cinematic: {
    id: 'cinematic',
    label: 'Cinematic',
    description: 'Measured editorial cadence for hero reveals, section transitions, and timelines.',
    duration: 620,
    delay: 40,
    easing: 'cinematic',
    cssEasing: MOTION_EASINGS.cinematic.css,
    bezier: MOTION_EASINGS.cinematic.bezier,
    physics: 'tween',
    stiffness: 210,
    damping: 28,
    mass: 1.2,
    trigger: 'inView',
    offsetY: 20,
    initialScale: 0.96,
  },
};

export const COMPONENT_PRESETS: Record<ComponentMotionPreset, MotionPresetConfig> = {
  tactilePress: {
    ...SIGNATURE_PRESETS.subtle,
    id: 'tactilePress',
    label: 'Tactile Press',
    description: 'Snappy micro-spring tap release for buttons and icon triggers.',
    duration: 140,
    physics: 'spring',
    stiffness: 520,
    damping: 32,
    trigger: 'press',
    offsetY: 0,
    initialScale: 0.975,
  },
  dialogOverlay: {
    ...SIGNATURE_PRESETS.subtle,
    id: 'dialogOverlay',
    label: 'Dialog Overlay',
    description: 'Synchronized backdrop opacity and blur transition.',
    duration: 180,
    easing: 'easeOut',
    physics: 'tween',
    offsetY: 0,
    initialScale: 1,
  },
  dialogContent: {
    ...SIGNATURE_PRESETS.spring,
    id: 'dialogContent',
    label: 'Dialog Content',
    description: 'Gentle spring scale and lift entrance for modal surfaces.',
    duration: 240,
    stiffness: 400,
    damping: 32,
    offsetY: 8,
    initialScale: 0.96,
  },
  popoverOrigin: {
    ...SIGNATURE_PRESETS.smooth,
    id: 'popoverOrigin',
    label: 'Popover Origin',
    description: 'Origin-aware floating reveal from trigger coordinates.',
    duration: 180,
    easing: 'expoOut',
    offsetY: 4,
    initialScale: 0.95,
  },
  drawerSlide: {
    ...SIGNATURE_PRESETS.spring,
    id: 'drawerSlide',
    label: 'Drawer Slide',
    description: 'Directional edge slide with interruptible spring damping.',
    duration: 280,
    stiffness: 340,
    damping: 34,
    offsetY: 0,
    initialScale: 1,
  },
  tabIndicator: {
    ...SIGNATURE_PRESETS.spring,
    id: 'tabIndicator',
    label: 'Tab Indicator',
    description: 'Shared-element layoutId glide across active tabs and nav items.',
    duration: 260,
    stiffness: 460,
    damping: 34,
    offsetY: 0,
    initialScale: 1,
  },
  toastSlide: {
    ...SIGNATURE_PRESETS.spring,
    id: 'toastSlide',
    label: 'Toast Slide',
    description: 'Edge-anchored notification slide and stack collapse.',
    duration: 240,
    stiffness: 380,
    damping: 30,
    offsetY: 12,
    initialScale: 0.96,
  },
  accordionExpand: {
    ...SIGNATURE_PRESETS.smooth,
    id: 'accordionExpand',
    label: 'Accordion Expand',
    description: 'Compositor-friendly expand/collapse reveal.',
    duration: 220,
    easing: 'expoOut',
    offsetY: 4,
    initialScale: 1,
  },
};

export const MOTION_PRESETS: Record<MotionPresetName, MotionPresetConfig> = {
  ...SIGNATURE_PRESETS,
  ...COMPONENT_PRESETS,
};

export interface ResolvedMotionConfig extends MotionPresetConfig {
  reducedMotion: boolean;
  disabled: boolean;
  effectiveDurationMs: number;
  effectiveDelayMs: number;
}

export function resolveMotionPreset(
  preset: MotionPresetName = 'smooth',
  overrides?: MotionOverrideConfig,
  globalConfig?: {
    reducedMotion?: boolean;
    disabled?: boolean;
    overrides?: MotionOverrideConfig;
  },
): ResolvedMotionConfig {
  const base = MOTION_PRESETS[preset] ?? MOTION_PRESETS.smooth;
  const g = globalConfig?.overrides ?? {};
  const o = overrides ?? {};

  const disabled = Boolean(o.disabled ?? g.disabled ?? globalConfig?.disabled ?? false);
  const reducedMotion = Boolean(
    o.reducedMotion ?? g.reducedMotion ?? globalConfig?.reducedMotion ?? false,
  );

  const easing = o.easing ?? g.easing ?? base.easing;
  const easingDef = MOTION_EASINGS[easing] ?? MOTION_EASINGS.expoOut;

  const duration = Math.max(0, o.duration ?? g.duration ?? base.duration);
  const delay = Math.max(0, o.delay ?? g.delay ?? base.delay);
  const stiffness = Math.max(40, o.stiffness ?? g.stiffness ?? base.stiffness);
  const damping = Math.max(4, o.damping ?? g.damping ?? base.damping);
  const mass = Math.max(0.2, o.mass ?? g.mass ?? base.mass);
  const physics = o.physics ?? g.physics ?? base.physics;
  const trigger = o.trigger ?? g.trigger ?? base.trigger;

  const effectiveDurationMs = disabled ? 0 : reducedMotion ? Math.min(duration, 80) : duration;
  const effectiveDelayMs = disabled || reducedMotion ? 0 : delay;

  return {
    ...base,
    duration,
    delay,
    easing,
    cssEasing: easingDef.css,
    bezier: easingDef.bezier,
    physics,
    stiffness,
    damping,
    mass,
    trigger,
    reducedMotion,
    disabled,
    effectiveDurationMs,
    effectiveDelayMs,
    offsetY: reducedMotion || disabled ? 0 : base.offsetY,
    initialScale: reducedMotion || disabled ? 1 : base.initialScale,
  };
}

export function toFramerTransition(resolved: ResolvedMotionConfig) {
  if (resolved.disabled || resolved.effectiveDurationMs === 0) {
    return { duration: 0, delay: 0 };
  }
  if (resolved.reducedMotion) {
    return {
      duration: resolved.effectiveDurationMs / 1000,
      delay: 0,
      ease: 'linear' as const,
    };
  }
  if (resolved.physics === 'spring') {
    return {
      type: 'spring' as const,
      stiffness: resolved.stiffness,
      damping: resolved.damping,
      mass: resolved.mass,
      delay: resolved.effectiveDelayMs / 1000,
    };
  }
  return {
    type: 'tween' as const,
    duration: resolved.effectiveDurationMs / 1000,
    delay: resolved.effectiveDelayMs / 1000,
    ease: resolved.bezier,
  };
}

export function toMotionCssVars(resolved: ResolvedMotionConfig): Record<string, string> {
  return {
    '--ts-motion-duration-active': `${resolved.effectiveDurationMs}ms`,
    '--ts-motion-delay-active': `${resolved.effectiveDelayMs}ms`,
    '--ts-motion-ease-active': resolved.cssEasing,
  };
}
