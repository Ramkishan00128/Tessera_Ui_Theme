'use client';

import {
  Children,
  useCallback,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import {
  toMotionCssVars,
  useInViewObserver,
  useMotionConfig,
  useSafeAnimationFrame,
  type MotionOverrideConfig,
  type MotionPresetName,
} from '@tessera-ui/motion';
import { composeRefs, cx } from '@tessera-ui/utils';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  surface?: 'default' | 'elevated' | 'glass' | 'muted';
  tilt?: boolean | { maxDeg?: number; perspective?: number };
  hoverElevation?: boolean;
  spotlight?: boolean;
  borderGlow?: boolean;
  reveal?: boolean | MotionPresetName;
  stagger?: boolean | number;
  motionConfig?: MotionOverrideConfig;
  disableMotion?: boolean;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

export function Card({
  surface = 'default',
  tilt = false,
  hoverElevation = false,
  spotlight = false,
  borderGlow = false,
  reveal = false,
  stagger = false,
  motionConfig,
  disableMotion = false,
  className,
  style,
  onPointerMove,
  onPointerLeave,
  children,
  ref,
  ...rest
}: CardProps) {
  const ctx = useMotionConfig();
  const presetName: MotionPresetName = typeof reveal === 'string' ? reveal : 'smooth';
  const resolved = ctx.resolvePreset(presetName, {
    ...motionConfig,
    disabled: disableMotion || motionConfig?.disabled,
  });
  const motionSuppressed = resolved.disabled || resolved.reducedMotion;

  const cardRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const { schedule, cancel } = useSafeAnimationFrame();

  const revealActive = Boolean(reveal) && !motionSuppressed;
  const { ref: revealObserverRef, inView } = useInViewObserver<HTMLDivElement>({
    once: true,
    disabled: !revealActive,
  });

  const tiltActive = Boolean(tilt) && !motionSuppressed;
  const spotlightActive = spotlight && !motionSuppressed;
  const borderGlowActive = borderGlow && !motionSuppressed;
  const pointerTracking = tiltActive || spotlightActive || borderGlowActive;

  const maxDeg = typeof tilt === 'object' ? (tilt.maxDeg ?? 8) : 8;
  const perspective = typeof tilt === 'object' ? (tilt.perspective ?? 900) : 900;

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(event);
      if (!pointerTracking || !cardRef.current) return;

      const rect = rectRef.current ?? cardRef.current.getBoundingClientRect();
      rectRef.current = rect;
      const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width)));
      const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / Math.max(1, rect.height)));

      schedule(() => {
        const el = cardRef.current;
        if (!el) return;
        if (spotlightActive || borderGlowActive) {
          el.style.setProperty('--ts-pointer-x', `${(px * 100).toFixed(1)}%`);
          el.style.setProperty('--ts-pointer-y', `${(py * 100).toFixed(1)}%`);
          el.style.setProperty('--ts-pointer-active', '1');
        }
        if (tiltActive) {
          const rotY = (px - 0.5) * 2 * maxDeg;
          const rotX = (0.5 - py) * 2 * maxDeg;
          el.style.setProperty('--ts-tilt-x', `${rotX.toFixed(2)}deg`);
          el.style.setProperty('--ts-tilt-y', `${rotY.toFixed(2)}deg`);
        }
      });
    },
    [
      borderGlowActive,
      maxDeg,
      onPointerMove,
      pointerTracking,
      schedule,
      spotlightActive,
      tiltActive,
    ],
  );

  const handlePointerLeave = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(event);
      rectRef.current = null;
      cancel();
      const el = cardRef.current;
      if (!el) return;
      el.style.setProperty('--ts-pointer-active', '0');
      el.style.setProperty('--ts-tilt-x', '0deg');
      el.style.setProperty('--ts-tilt-y', '0deg');
    },
    [cancel, onPointerLeave],
  );

  const staggerStepMs = typeof stagger === 'number' ? stagger : 55;
  const staggerActive = Boolean(stagger) && !motionSuppressed;

  const cardStyle: CSSProperties = {
    ...(motionSuppressed ? undefined : toMotionCssVars(resolved)),
    ...(tiltActive ? ({ '--ts-perspective': `${perspective}px` } as CSSProperties) : undefined),
    ...(revealActive
      ? {
          opacity: inView ? 1 : 0,
          transform: inView ? undefined : `translate3d(0, ${Math.max(8, resolved.offsetY)}px, 0)`,
          transition: `opacity ${resolved.effectiveDurationMs}ms ${resolved.cssEasing}, transform ${resolved.effectiveDurationMs}ms ${resolved.cssEasing}`,
        }
      : undefined),
    ...style,
  };

  const renderedChildren = staggerActive
    ? Children.map(children, (child, idx) => (
        <div
          className="ts-card-stagger-slot"
          style={{
            opacity: !revealActive || inView ? 1 : 0,
            transform: !revealActive || inView ? 'translate3d(0, 0, 0)' : 'translate3d(0, 10px, 0)',
            transition: `opacity ${resolved.effectiveDurationMs}ms ${resolved.cssEasing} ${idx * staggerStepMs}ms, transform ${resolved.effectiveDurationMs}ms ${resolved.cssEasing} ${idx * staggerStepMs}ms`,
          }}
        >
          {child}
        </div>
      ))
    : children;

  return (
    <div
      ref={composeRefs(ref, cardRef, revealObserverRef)}
      data-motion-reveal={revealActive ? (inView ? 'visible' : 'hidden') : undefined}
      data-motion-tilt={tiltActive ? 'true' : undefined}
      data-motion-spotlight={spotlightActive ? 'true' : undefined}
      data-motion-border-glow={borderGlowActive ? 'true' : undefined}
      className={cx(
        'ts-card',
        surface !== 'default' && `ts-card--${surface}`,
        hoverElevation && !motionSuppressed && 'ts-card--hover-elevation',
        tiltActive && 'ts-card--tilt',
        spotlightActive && 'ts-card--spotlight',
        borderGlowActive && 'ts-card--border-glow',
        className,
      )}
      style={cardStyle}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...rest}
    >
      {spotlightActive && <div className="ts-card-spotlight-layer" aria-hidden="true" />}
      {borderGlowActive && <div className="ts-card-border-glow-layer" aria-hidden="true" />}
      {renderedChildren}
    </div>
  );
}

export interface CardExpandableContentProps extends HTMLAttributes<HTMLDivElement> {
  expanded: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function CardExpandableContent({
  expanded,
  className,
  children,
  ref,
  ...rest
}: CardExpandableContentProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const isStatic = reducedMotion || !enabled;

  return (
    <div
      ref={ref}
      aria-hidden={!expanded}
      data-state={expanded ? 'open' : 'closed'}
      data-motion-reduced={isStatic ? 'true' : undefined}
      className={cx('ts-card-expandable', expanded && 'ts-card-expandable--open', className)}
      {...rest}
    >
      <div className="ts-card-expandable-inner">{children}</div>
    </div>
  );
}

export function CardHeader({
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={cx('ts-card-header', className)} {...rest}>
      {children}
    </div>
  );
}

export function CardTitle({
  as = 'h3',
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLHeadingElement> & {
  as?: 'h2' | 'h3' | 'h4';
  ref?: Ref<HTMLHeadingElement>;
  children?: ReactNode;
}) {
  const Tag = as;
  return (
    <Tag ref={ref} className={cx('ts-card-title', className)} {...rest}>
      {children}
    </Tag>
  );
}

export function CardDescription({
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLParagraphElement> & { ref?: Ref<HTMLParagraphElement> }) {
  return (
    <p ref={ref} className={cx('ts-card-description', className)} {...rest}>
      {children}
    </p>
  );
}

export function CardContent({
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={cx('ts-card-content', className)} {...rest}>
      {children}
    </div>
  );
}

export function CardFooter({
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={cx('ts-card-footer', className)} {...rest}>
      {children}
    </div>
  );
}
