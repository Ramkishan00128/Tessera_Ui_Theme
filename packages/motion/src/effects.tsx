'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
  type SVGProps,
} from 'react';
import { cx, isBrowser } from '@tessera-ui/utils';
import {
  useInViewObserver,
  useMotionConfig,
  useSafeAnimationFrame,
  type MotionOverrideConfig,
  type MotionPresetName,
} from './index.tsx';

export interface AnimatedGradientProps extends HTMLAttributes<HTMLDivElement> {
  disabled?: boolean;
  speed?: 'slow' | 'medium' | 'fast';
  children?: ReactNode;
}

export function AnimatedGradient({
  disabled = false,
  speed = 'medium',
  className,
  children,
  ...rest
}: AnimatedGradientProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const active = !disabled && enabled && !reducedMotion;

  return (
    <div
      data-motion-gradient={active ? speed : 'static'}
      className={cx('ts-animated-gradient', active && `ts-animated-gradient--${speed}`, className)}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface AnimatedBorderProps extends HTMLAttributes<HTMLDivElement> {
  disabled?: boolean;
  active?: boolean;
  children: ReactNode;
}

export function AnimatedBorder({
  disabled = false,
  active = true,
  className,
  children,
  ...rest
}: AnimatedBorderProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const isAnimating = active && !disabled && enabled && !reducedMotion;

  return (
    <div
      data-motion-border={isAnimating ? 'active' : 'static'}
      className={cx('ts-animated-border', isAnimating && 'ts-animated-border--active', className)}
      {...rest}
    >
      <div className="ts-animated-border-inner">{children}</div>
    </div>
  );
}

export interface ParticleBurstProps extends HTMLAttributes<HTMLDivElement> {
  /** Increment or change this key to trigger a controlled particle burst */
  triggerKey: number;
  count?: number;
  disabled?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  hueShift: number;
}

export function ParticleBurst({
  triggerKey,
  count = 18,
  disabled = false,
  className,
  style,
  ...rest
}: ParticleBurstProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const isDisabled = disabled || !enabled || reducedMotion;

  useEffect(() => {
    if (isDisabled || triggerKey <= 0 || !isBrowser) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext?.('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cxPos = width / 2;
    const cyPos = height / 2;
    const clampedCount = Math.min(36, Math.max(4, count));

    const particles: Particle[] = Array.from({ length: clampedCount }, (_, i) => {
      const angle = (Math.PI * 2 * i) / clampedCount + (Math.random() - 0.5) * 0.35;
      const velocity = 1.8 + Math.random() * 2.8;
      return {
        x: cxPos,
        y: cyPos,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        size: 2 + Math.random() * 2.5,
        alpha: 1,
        hueShift: i % 3 === 0 ? 258 : i % 3 === 1 ? 195 : 152,
      };
    });

    let alive = true;
    const tick = () => {
      if (!alive) return;
      ctx.clearRect(0, 0, width, height);
      let remaining = 0;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.vx *= 0.97;
        p.alpha -= 0.025;
        if (p.alpha > 0.02) {
          remaining += 1;
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = `hsl(${p.hueShift}, 82%, 58%)`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      if (remaining > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      alive = false;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [count, isDisabled, triggerKey]);

  return (
    <div
      aria-hidden="true"
      data-motion-particles={isDisabled ? 'disabled' : 'ready'}
      className={cx('ts-particle-burst', className)}
      style={style}
      {...rest}
    >
      <canvas ref={canvasRef} width={220} height={140} className="ts-particle-canvas" />
    </div>
  );
}

export interface SvgPathDrawProps extends SVGProps<SVGSVGElement> {
  d: string;
  durationMs?: number;
  replayKey?: number;
  disabled?: boolean;
}

export function SvgPathDraw({
  d,
  durationMs = 850,
  replayKey = 0,
  disabled = false,
  className,
  viewBox = '0 0 120 40',
  ...rest
}: SvgPathDrawProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const isStatic = disabled || !enabled || reducedMotion;
  const pathRef = useRef<SVGPathElement | null>(null);
  const [length, setLength] = useState(240);
  const drawKey = `${replayKey}:${d}`;
  const [drawnKey, setDrawnKey] = useState<string | null>(null);
  const drawn = isStatic || drawnKey === drawKey;

  useEffect(() => {
    const path = pathRef.current;
    if (path && typeof path.getTotalLength === 'function') {
      try {
        const measured = path.getTotalLength();
        if (measured > 0) setLength(measured);
      } catch {
        setLength(240);
      }
    }
  }, [d]);

  useEffect(() => {
    if (isStatic || !isBrowser) return;
    const id = window.requestAnimationFrame(() => setDrawnKey(drawKey));
    return () => {
      window.cancelAnimationFrame(id);
    };
  }, [drawKey, isStatic]);

  return (
    <svg
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cx('ts-svg-draw', className)}
      {...rest}
    >
      <path
        ref={pathRef}
        d={d}
        strokeDasharray={length}
        strokeDashoffset={isStatic || drawn ? 0 : length}
        style={{
          transition: isStatic
            ? undefined
            : `stroke-dashoffset ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`,
        }}
      />
    </svg>
  );
}

export interface TextRevealProps extends HTMLAttributes<HTMLSpanElement> {
  text: string;
  mode?: 'word' | 'char';
  preset?: MotionPresetName;
  config?: MotionOverrideConfig;
  staggerMs?: number;
  trigger?: 'mount' | 'inView';
  disabled?: boolean;
}

export function TextReveal({
  text,
  mode = 'word',
  preset = 'smooth',
  config,
  staggerMs = 36,
  trigger = 'mount',
  disabled = false,
  className,
  ...rest
}: TextRevealProps) {
  const ctx = useMotionConfig();
  const resolved = ctx.resolvePreset(preset, { ...config, disabled });
  const isStatic = resolved.disabled || resolved.reducedMotion;
  const { ref, inView } = useInViewObserver<HTMLSpanElement>({
    once: true,
    disabled: isStatic || trigger === 'mount',
  });
  const visible = isStatic || trigger === 'mount' ? true : inView;

  const segments = mode === 'char' ? Array.from(text) : text.split(/(\s+)/);

  return (
    <span
      ref={ref}
      aria-label={text}
      data-motion-text-reveal={isStatic ? 'static' : visible ? 'visible' : 'hidden'}
      className={cx('ts-text-reveal', className)}
      {...rest}
    >
      {segments.map((segment, index) => {
        if (/^\s+$/.test(segment)) {
          return (
            <span key={index} aria-hidden="true">
              {segment}
            </span>
          );
        }
        const delayMs = isStatic ? 0 : resolved.effectiveDelayMs + index * staggerMs;
        return (
          <span
            key={index}
            aria-hidden="true"
            className="ts-text-reveal-segment"
            style={{
              opacity: visible ? 1 : 0,
              transform:
                visible || isStatic
                  ? 'translate3d(0, 0, 0)'
                  : `translate3d(0, ${Math.max(8, resolved.offsetY)}px, 0)`,
              transition: isStatic
                ? undefined
                : `opacity ${resolved.effectiveDurationMs}ms ${resolved.cssEasing} ${delayMs}ms, transform ${resolved.effectiveDurationMs}ms ${resolved.cssEasing} ${delayMs}ms`,
            }}
          >
            {segment}
          </span>
        );
      })}
    </span>
  );
}

export interface CursorFollowerProps extends HTMLAttributes<HTMLDivElement> {
  containerRef?: RefObject<HTMLElement | null>;
  size?: number;
  disabled?: boolean;
}

export function CursorFollower({
  containerRef,
  size = 180,
  disabled = false,
  className,
  style,
  ...rest
}: CursorFollowerProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const followerRef = useRef<HTMLDivElement | null>(null);
  const { schedule } = useSafeAnimationFrame();
  const isDisabled = disabled || !enabled || reducedMotion;

  const updatePosition = useCallback(
    (clientX: number, clientY: number) => {
      schedule(() => {
        const node = followerRef.current;
        if (!node) return;
        const container = containerRef?.current ?? node.parentElement;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        const x = clientX - rect.left - size / 2;
        const y = clientY - rect.top - size / 2;
        node.style.opacity = '1';
        node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
    },
    [containerRef, schedule, size],
  );

  useEffect(() => {
    if (isDisabled || !isBrowser) return;
    const node = followerRef.current;
    const container = containerRef?.current ?? node?.parentElement;
    if (!container || !node) return;

    const handleMove = (event: PointerEvent) => {
      updatePosition(event.clientX, event.clientY);
    };
    const handleLeave = () => {
      node.style.opacity = '0';
    };

    container.addEventListener('pointermove', handleMove, { passive: true });
    container.addEventListener('pointerleave', handleLeave);

    return () => {
      container.removeEventListener('pointermove', handleMove);
      container.removeEventListener('pointerleave', handleLeave);
    };
  }, [containerRef, isDisabled, updatePosition]);

  if (isDisabled) return null;

  return (
    <div
      ref={followerRef}
      aria-hidden="true"
      data-motion-cursor-follower="true"
      className={cx('ts-cursor-follower', className)}
      style={{
        width: size,
        height: size,
        opacity: 0,
        ...style,
      }}
      {...rest}
    />
  );
}
