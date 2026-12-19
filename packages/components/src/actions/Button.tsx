'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { AlertCircleIcon, CheckIcon } from '@tessera-ui/icons';
import {
  toMotionCssVars,
  useMotionConfig,
  useSafeAnimationFrame,
  type MotionOverrideConfig,
  type MotionPresetName,
} from '@tessera-ui/motion';
import { Slot } from '@tessera-ui/primitives';
import { composeRefs, cx, isBrowser, tv } from '@tessera-ui/utils';

const buttonVariants = tv({
  base: 'ts-button',
  variants: {
    variant: {
      solid: 'ts-button--solid',
      secondary: 'ts-button--secondary',
      outline: 'ts-button--outline',
      ghost: 'ts-button--ghost',
      danger: 'ts-button--danger',
    },
    size: {
      sm: 'ts-button--sm',
      md: 'ts-button--md',
      lg: 'ts-button--lg',
    },
    effect: {
      none: '',
      gradient: 'ts-button--gradient',
      borderTrace: 'ts-button--border-trace',
      shimmer: 'ts-button--shimmer',
    },
  },
  defaultVariants: {
    variant: 'solid',
    size: 'md',
    effect: 'none',
  },
});

export type ButtonFeedbackState = 'idle' | 'loading' | 'success' | 'error';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'solid' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  asChild?: boolean;
  loading?: boolean;
  feedback?: ButtonFeedbackState;
  magnetic?: boolean | { strength?: number };
  ripple?: boolean;
  effect?: 'none' | 'gradient' | 'borderTrace' | 'shimmer';
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  motionPreset?: MotionPresetName;
  motionConfig?: MotionOverrideConfig;
  disableMotion?: boolean;
  ref?: Ref<HTMLButtonElement>;
  children?: ReactNode;
}

interface RippleInstance {
  id: number;
  x: number;
  y: number;
  size: number;
}

export function Button({
  variant = 'solid',
  size = 'md',
  asChild = false,
  loading = false,
  feedback,
  magnetic = false,
  ripple = false,
  effect = 'none',
  leadingIcon,
  trailingIcon,
  motionPreset = 'tactilePress',
  motionConfig,
  disableMotion = false,
  disabled,
  type = 'button',
  className,
  style,
  onClick,
  onPointerMove,
  onPointerLeave,
  children,
  ref,
  ...rest
}: ButtonProps) {
  const ctx = useMotionConfig();
  const resolved = ctx.resolvePreset(motionPreset, {
    ...motionConfig,
    disabled: disableMotion || motionConfig?.disabled,
  });

  const resolvedFeedback: ButtonFeedbackState = feedback ?? (loading ? 'loading' : 'idle');
  const isBusy = resolvedFeedback === 'loading';
  const isDisabled = Boolean(disabled || isBusy);
  const motionSuppressed = resolved.disabled || resolved.reducedMotion;

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rippleIdRef = useRef(0);
  const rippleTimersRef = useRef<Set<number>>(new Set());
  const { schedule, cancel } = useSafeAnimationFrame();
  const [ripples, setRipples] = useState<RippleInstance[]>([]);

  useEffect(() => {
    const timers = rippleTimersRef.current;
    return () => {
      if (isBrowser) {
        timers.forEach((timerId) => window.clearTimeout(timerId));
      }
      timers.clear();
    };
  }, []);

  const magneticStrength =
    typeof magnetic === 'object' ? (magnetic.strength ?? 0.28) : magnetic ? 0.28 : 0;
  const magneticActive = Boolean(magnetic) && !motionSuppressed && !isDisabled;

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      onPointerMove?.(event);
      if (!magneticActive || !buttonRef.current) return;

      const rect = rectRef.current ?? buttonRef.current.getBoundingClientRect();
      rectRef.current = rect;
      const offsetX = (event.clientX - (rect.left + rect.width / 2)) * magneticStrength;
      const offsetY = (event.clientY - (rect.top + rect.height / 2)) * magneticStrength;

      schedule(() => {
        const el = buttonRef.current;
        if (!el) return;
        el.style.setProperty('--ts-mag-x', `${offsetX.toFixed(2)}px`);
        el.style.setProperty('--ts-mag-y', `${offsetY.toFixed(2)}px`);
      });
    },
    [magneticActive, magneticStrength, onPointerMove, schedule],
  );

  const handlePointerLeave = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      onPointerLeave?.(event);
      rectRef.current = null;
      cancel();
      if (buttonRef.current) {
        buttonRef.current.style.setProperty('--ts-mag-x', '0px');
        buttonRef.current.style.setProperty('--ts-mag-y', '0px');
      }
    },
    [cancel, onPointerLeave],
  );

  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      if (ripple && !motionSuppressed && !isDisabled && buttonRef.current && isBrowser) {
        const rect = buttonRef.current.getBoundingClientRect();
        const maxDim = Math.max(rect.width, rect.height, 40) * 1.6;
        const x = event.clientX ? event.clientX - rect.left : rect.width / 2;
        const y = event.clientY ? event.clientY - rect.top : rect.height / 2;
        const id = ++rippleIdRef.current;
        setRipples((prev) => [...prev.slice(-3), { id, x, y, size: maxDim }]);
        const timerId = window.setTimeout(() => {
          rippleTimersRef.current.delete(timerId);
          setRipples((prev) => prev.filter((item) => item.id !== id));
        }, 560);
        rippleTimersRef.current.add(timerId);
      }
      onClick?.(event);
    },
    [isDisabled, motionSuppressed, onClick, ripple],
  );

  const classes = cx(
    buttonVariants({ variant, size, effect: motionSuppressed ? 'none' : effect }),
    magneticActive && 'ts-button--magnetic',
    resolvedFeedback !== 'idle' && `ts-button--feedback-${resolvedFeedback}`,
    className,
  );

  const motionStyle: CSSProperties = {
    ...(motionSuppressed ? undefined : toMotionCssVars(resolved)),
    ...style,
  };

  if (asChild) {
    return (
      <Slot
        ref={composeRefs(ref as Ref<HTMLElement>, buttonRef as Ref<HTMLElement>)}
        className={classes}
        style={motionStyle}
        data-motion-preset={motionSuppressed ? undefined : resolved.id}
        data-motion-reduced={resolved.reducedMotion ? 'true' : undefined}
        aria-disabled={isDisabled || undefined}
        aria-busy={isBusy || undefined}
        onClick={handleClick as unknown as ButtonHTMLAttributes<HTMLElement>['onClick']}
        {...rest}
      >
        {children}
      </Slot>
    );
  }

  return (
    <button
      ref={composeRefs(ref, buttonRef)}
      type={type}
      disabled={isDisabled}
      aria-busy={isBusy || undefined}
      data-motion-preset={motionSuppressed ? undefined : resolved.id}
      data-motion-reduced={resolved.reducedMotion ? 'true' : undefined}
      data-feedback={resolvedFeedback}
      className={classes}
      style={motionStyle}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      {...rest}
    >
      {ripple && !motionSuppressed && ripples.length > 0 && (
        <span className="ts-button-ripple-layer" aria-hidden="true">
          {ripples.map((r) => (
            <span
              key={r.id}
              className="ts-button-ripple"
              style={{
                width: r.size,
                height: r.size,
                left: r.x - r.size / 2,
                top: r.y - r.size / 2,
              }}
            />
          ))}
        </span>
      )}

      {resolvedFeedback === 'loading' && <span className="ts-button-spinner" aria-hidden="true" />}
      {resolvedFeedback === 'success' && (
        <span className="ts-button-icon ts-button-icon--state" aria-hidden="true">
          <CheckIcon size={15} />
        </span>
      )}
      {resolvedFeedback === 'error' && (
        <span className="ts-button-icon ts-button-icon--state" aria-hidden="true">
          <AlertCircleIcon size={15} />
        </span>
      )}
      {resolvedFeedback === 'idle' && leadingIcon && (
        <span className="ts-button-icon ts-button-icon--leading" aria-hidden="true">
          {leadingIcon}
        </span>
      )}

      <span className="ts-button-label">{children}</span>

      {resolvedFeedback === 'idle' && trailingIcon && (
        <span className="ts-button-icon ts-button-icon--trailing" aria-hidden="true">
          {trailingIcon}
        </span>
      )}
    </button>
  );
}
