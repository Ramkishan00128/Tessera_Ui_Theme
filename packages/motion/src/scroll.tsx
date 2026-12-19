'use client';

import {
  Children,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from 'react';
import { cx, isBrowser } from '@tessera-ui/utils';
import {
  useInViewObserver,
  useMotionConfig,
  useSafeAnimationFrame,
  type MotionOverrideConfig,
  type MotionPresetName,
} from './index.tsx';

export interface ScrollRevealProps extends HTMLAttributes<HTMLDivElement> {
  preset?: MotionPresetName;
  config?: MotionOverrideConfig;
  once?: boolean;
  threshold?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  distance?: number;
  disabled?: boolean;
  children: ReactNode;
}

export function ScrollReveal({
  preset = 'smooth',
  config,
  once = true,
  threshold = 0.15,
  direction = 'up',
  distance = 18,
  disabled = false,
  className,
  style,
  children,
  ...rest
}: ScrollRevealProps) {
  const ctx = useMotionConfig();
  const resolved = ctx.resolvePreset(preset, { ...config, disabled });
  const skipAnimation = resolved.disabled || resolved.reducedMotion;
  const { ref, inView } = useInViewObserver<HTMLDivElement>({
    once,
    threshold,
    disabled: skipAnimation,
  });

  const translate = (() => {
    if (skipAnimation || inView || direction === 'none') return 'translate3d(0, 0, 0)';
    if (direction === 'up') return `translate3d(0, ${distance}px, 0)`;
    if (direction === 'down') return `translate3d(0, -${distance}px, 0)`;
    if (direction === 'left') return `translate3d(${distance}px, 0, 0)`;
    return `translate3d(-${distance}px, 0, 0)`;
  })();

  return (
    <div
      ref={ref}
      data-motion-reveal={skipAnimation ? 'static' : inView ? 'visible' : 'hidden'}
      data-motion-preset={skipAnimation ? undefined : resolved.id}
      className={cx('ts-scroll-reveal', className)}
      style={{
        opacity: skipAnimation || inView ? 1 : 0,
        transform: translate,
        transition: skipAnimation
          ? undefined
          : `opacity ${resolved.effectiveDurationMs}ms ${resolved.cssEasing} ${resolved.effectiveDelayMs}ms, transform ${resolved.effectiveDurationMs}ms ${resolved.cssEasing} ${resolved.effectiveDelayMs}ms`,
        willChange: skipAnimation ? undefined : 'transform, opacity',
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface ParallaxProps extends HTMLAttributes<HTMLDivElement> {
  speed?: number;
  maxOffset?: number;
  disabled?: boolean;
  scrollContainerRef?: RefObject<HTMLElement | null>;
  children: ReactNode;
}

export function Parallax({
  speed = 0.18,
  maxOffset = 48,
  disabled = false,
  scrollContainerRef,
  className,
  style,
  children,
  ...rest
}: ParallaxProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { schedule } = useSafeAnimationFrame();
  const isStatic = disabled || !enabled || reducedMotion;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || isStatic || !isBrowser) {
      if (el) el.style.transform = '';
      return;
    }

    const update = () => {
      schedule(() => {
        const node = containerRef.current;
        if (!node) return;
        const rect = node.getBoundingClientRect();
        const viewportCenter = window.innerHeight * 0.5;
        const elementCenter = rect.top + rect.height * 0.5;
        const raw = (viewportCenter - elementCenter) * speed;
        const clamped = Math.max(-maxOffset, Math.min(maxOffset, raw));
        node.style.transform = `translate3d(0, ${clamped.toFixed(2)}px, 0)`;
      });
    };

    update();
    const target: EventTarget = scrollContainerRef?.current ?? window;
    target.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });

    return () => {
      target.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [isStatic, maxOffset, schedule, scrollContainerRef, speed]);

  return (
    <div
      ref={containerRef}
      data-motion-parallax={isStatic ? 'static' : 'active'}
      className={cx('ts-parallax', className)}
      style={{
        willChange: isStatic ? undefined : 'transform',
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface StaggerGroupProps extends HTMLAttributes<HTMLDivElement> {
  preset?: MotionPresetName;
  staggerMs?: number;
  trigger?: 'mount' | 'inView';
  disabled?: boolean;
  children: ReactNode;
}

export function StaggerGroup({
  preset = 'smooth',
  staggerMs = 55,
  trigger = 'inView',
  disabled = false,
  className,
  children,
  ...rest
}: StaggerGroupProps) {
  const ctx = useMotionConfig();
  const resolved = ctx.resolvePreset(preset, { disabled });
  const isStatic = resolved.disabled || resolved.reducedMotion;
  const { ref, inView } = useInViewObserver<HTMLDivElement>({
    once: true,
    disabled: isStatic || trigger === 'mount',
  });
  const visible = isStatic || trigger === 'mount' ? true : inView;

  const items = Children.toArray(children);

  return (
    <div
      ref={ref}
      data-motion-stagger={isStatic ? 'static' : visible ? 'visible' : 'hidden'}
      className={cx('ts-stagger-group', className)}
      {...rest}
    >
      {items.map((child, idx) => {
        const delayMs = isStatic ? 0 : resolved.effectiveDelayMs + idx * staggerMs;
        return (
          <div
            key={idx}
            className="ts-stagger-item"
            style={{
              opacity: visible ? 1 : 0,
              transform:
                visible || isStatic
                  ? 'translate3d(0, 0, 0)'
                  : `translate3d(0, ${resolved.offsetY || 10}px, 0)`,
              transition: isStatic
                ? undefined
                : `opacity ${resolved.effectiveDurationMs}ms ${resolved.cssEasing} ${delayMs}ms, transform ${resolved.effectiveDurationMs}ms ${resolved.cssEasing} ${delayMs}ms`,
            }}
          >
            {child}
          </div>
        );
      })}
    </div>
  );
}

export interface StaggerItemProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function StaggerItem({ className, children, ...rest }: StaggerItemProps) {
  return (
    <div className={cx('ts-stagger-item-inner', className)} {...rest}>
      {children}
    </div>
  );
}

export interface SectionTransitionProps extends HTMLAttributes<HTMLElement> {
  activeKey: string | number;
  preset?: MotionPresetName;
  config?: MotionOverrideConfig;
  disabled?: boolean;
  children: ReactNode;
}

export function SectionTransition({
  activeKey,
  preset = 'smooth',
  config,
  disabled = false,
  className,
  style,
  children,
  ...rest
}: SectionTransitionProps) {
  const ctx = useMotionConfig();
  const resolved = ctx.resolvePreset(preset, { ...config, disabled });
  const isStatic = resolved.disabled || resolved.reducedMotion;
  const [enteredKey, setEnteredKey] = useState<string | number | null>(null);
  const entered = isStatic || enteredKey === activeKey;

  useEffect(() => {
    if (isStatic || !isBrowser) return;
    const id = window.requestAnimationFrame(() => setEnteredKey(activeKey));
    return () => {
      window.cancelAnimationFrame(id);
    };
  }, [activeKey, isStatic]);

  return (
    <section
      key={activeKey}
      data-motion-section={isStatic ? 'static' : entered ? 'entered' : 'entering'}
      className={cx('ts-section-transition', className)}
      style={{
        opacity: isStatic || entered ? 1 : 0,
        transform:
          isStatic || entered
            ? 'translate3d(0, 0, 0)'
            : `translate3d(0, ${Math.max(4, resolved.offsetY)}px, 0)`,
        transition: isStatic
          ? undefined
          : `opacity ${resolved.effectiveDurationMs}ms ${resolved.cssEasing}, transform ${resolved.effectiveDurationMs}ms ${resolved.cssEasing}`,
        ...style,
      }}
      {...rest}
    >
      {children}
    </section>
  );
}

export interface ScrollProgressProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'bar' | 'ring';
  targetRef?: RefObject<HTMLElement | null>;
  size?: number;
  strokeWidth?: number;
  disabled?: boolean;
}

export function ScrollProgress({
  variant = 'bar',
  targetRef,
  size = 44,
  strokeWidth = 3,
  disabled = false,
  className,
  style,
  ...rest
}: ScrollProgressProps) {
  const { enabled } = useMotionConfig();
  const barRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<SVGCircleElement | null>(null);
  const { schedule } = useSafeAnimationFrame();
  const [percent, setPercent] = useState(0);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    if (disabled || !enabled || !isBrowser) return;

    const update = () => {
      schedule(() => {
        const container = targetRef?.current;
        const ratio = container
          ? Math.max(
              0,
              Math.min(
                1,
                container.scrollTop / Math.max(1, container.scrollHeight - container.clientHeight),
              ),
            )
          : Math.max(
              0,
              Math.min(
                1,
                window.scrollY /
                  Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
              ),
            );

        if (barRef.current) {
          barRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
        }
        if (ringRef.current) {
          ringRef.current.style.strokeDashoffset = `${(circumference * (1 - ratio)).toFixed(2)}`;
        }
        setPercent(Math.round(ratio * 100));
      });
    };

    update();
    const target: EventTarget = targetRef?.current ?? window;
    target.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });

    return () => {
      target.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [circumference, disabled, enabled, schedule, targetRef]);

  if (variant === 'ring') {
    return (
      <div
        role="progressbar"
        aria-label="Scroll progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className={cx('ts-scroll-progress ts-scroll-progress--ring', className)}
        style={{ width: size, height: size, ...style }}
        {...rest}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--ts-border-subtle)"
            strokeWidth={strokeWidth}
          />
          <circle
            ref={ringRef}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--ts-accent-solid)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
            style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      role="progressbar"
      aria-label="Scroll progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cx('ts-scroll-progress ts-scroll-progress--bar', className)}
      style={style}
      {...rest}
    >
      <div ref={barRef} className="ts-scroll-progress-fill" />
    </div>
  );
}
