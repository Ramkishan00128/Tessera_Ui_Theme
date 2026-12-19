'use client';

import {
  useCallback,
  useRef,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import {
  toMotionCssVars,
  useMotionConfig,
  useSafeAnimationFrame,
  type MotionOverrideConfig,
  type MotionPresetName,
} from '@tessera-ui/motion';
import { Slot } from '@tessera-ui/primitives';
import { composeRefs, cx, tv } from '@tessera-ui/utils';

const iconButtonVariants = tv({
  base: 'ts-icon-button',
  variants: {
    variant: {
      solid: 'ts-button--solid',
      secondary: 'ts-button--secondary',
      outline: 'ts-button--outline',
      ghost: 'ts-button--ghost',
      soft: 'ts-icon-button--soft',
      danger: 'ts-button--danger',
    },
    size: {
      xs: 'ts-icon-button--xs',
      sm: 'ts-icon-button--sm',
      md: 'ts-icon-button--md',
      lg: 'ts-icon-button--lg',
    },
    shape: {
      square: 'ts-icon-button--square',
      circle: 'ts-icon-button--circle',
    },
  },
  defaultVariants: {
    variant: 'outline',
    size: 'md',
    shape: 'square',
  },
});

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: 'solid' | 'secondary' | 'outline' | 'ghost' | 'soft' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  shape?: 'square' | 'circle';
  loading?: boolean;
  magnetic?: boolean;
  asChild?: boolean;
  motionPreset?: MotionPresetName;
  motionConfig?: MotionOverrideConfig;
  disableMotion?: boolean;
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
}

export function IconButton({
  label,
  variant = 'outline',
  size = 'md',
  shape = 'square',
  loading = false,
  magnetic = false,
  asChild = false,
  motionPreset = 'tactilePress',
  motionConfig,
  disableMotion = false,
  disabled,
  type = 'button',
  className,
  style,
  onPointerMove,
  onPointerLeave,
  children,
  ref,
  ...rest
}: IconButtonProps) {
  const ctx = useMotionConfig();
  const resolved = ctx.resolvePreset(motionPreset, {
    ...motionConfig,
    disabled: disableMotion || motionConfig?.disabled,
  });
  const motionSuppressed = resolved.disabled || resolved.reducedMotion;
  const isDisabled = Boolean(disabled || loading);

  const btnRef = useRef<HTMLButtonElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const { schedule, cancel } = useSafeAnimationFrame();
  const magneticActive = magnetic && !motionSuppressed && !isDisabled;

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      onPointerMove?.(event);
      if (!magneticActive || !btnRef.current) return;
      const rect = rectRef.current ?? btnRef.current.getBoundingClientRect();
      rectRef.current = rect;
      const ox = (event.clientX - (rect.left + rect.width / 2)) * 0.28;
      const oy = (event.clientY - (rect.top + rect.height / 2)) * 0.28;
      schedule(() => {
        if (!btnRef.current) return;
        btnRef.current.style.setProperty('--ts-mag-x', `${ox.toFixed(2)}px`);
        btnRef.current.style.setProperty('--ts-mag-y', `${oy.toFixed(2)}px`);
      });
    },
    [magneticActive, onPointerMove, schedule],
  );

  const handlePointerLeave = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      onPointerLeave?.(event);
      rectRef.current = null;
      cancel();
      if (btnRef.current) {
        btnRef.current.style.setProperty('--ts-mag-x', '0px');
        btnRef.current.style.setProperty('--ts-mag-y', '0px');
      }
    },
    [cancel, onPointerLeave],
  );

  const classes = cx(
    iconButtonVariants({ variant, size, shape }),
    magneticActive && 'ts-button--magnetic',
    className,
  );

  const motionStyle: CSSProperties = {
    ...(motionSuppressed ? undefined : toMotionCssVars(resolved)),
    ...style,
  };

  if (asChild) {
    return (
      <Slot
        ref={composeRefs(ref as Ref<HTMLElement>, btnRef as Ref<HTMLElement>)}
        aria-label={label}
        title={rest.title ?? label}
        aria-busy={loading || undefined}
        aria-disabled={isDisabled || undefined}
        data-motion-preset={motionSuppressed ? undefined : resolved.id}
        className={classes}
        style={motionStyle}
        {...rest}
      >
        {children}
      </Slot>
    );
  }

  return (
    <button
      ref={composeRefs(ref, btnRef)}
      type={type}
      aria-label={label}
      title={rest.title ?? label}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      data-motion-preset={motionSuppressed ? undefined : resolved.id}
      data-motion-reduced={resolved.reducedMotion ? 'true' : undefined}
      className={classes}
      style={motionStyle}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...rest}
    >
      {loading ? <span className="ts-button-spinner" aria-hidden="true" /> : children}
    </button>
  );
}
