'use client';

import { useEffect, useState, type CSSProperties, type HTMLAttributes, type Ref } from 'react';
import { useInViewObserver, useMotionConfig } from '@tessera-ui/motion';
import { composeRefs, cx } from '@tessera-ui/utils';

export type AnimatedTextVariant = 'word-reveal' | 'blur-in' | 'split-rise' | 'number-ticker';

export interface AnimatedTextProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  text?: string;
  value?: number;
  formatValue?: (val: number) => string;
  variant?: AnimatedTextVariant;
  as?: 'p' | 'span' | 'h1' | 'h2' | 'h3' | 'h4';
  staggerMs?: number;
  durationMs?: number;
  disableMotion?: boolean;
  ref?: Ref<HTMLElement>;
}

export function AnimatedText({
  text = '',
  value,
  formatValue = (v) => Math.round(v).toLocaleString(),
  variant = 'word-reveal',
  as = 'p',
  staggerMs = 45,
  durationMs = 520,
  disableMotion = false,
  className,
  ref,
  ...rest
}: AnimatedTextProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const motionSuppressed = disableMotion || reducedMotion || !enabled;

  const { ref: observerRef, inView } = useInViewObserver<HTMLElement>({
    once: true,
    disabled: motionSuppressed,
  });

  const [displayNum, setDisplayNum] = useState<number>(value ?? 0);

  useEffect(() => {
    if (variant !== 'number-ticker' || value === undefined || motionSuppressed) {
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const from = 0;
    const to = value;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / Math.max(120, durationMs));
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayNum(from + (to - from) * eased);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [durationMs, motionSuppressed, value, variant]);

  const Tag = as;

  if (variant === 'number-ticker') {
    const resolved =
      value !== undefined ? formatValue(motionSuppressed ? value : displayNum) : text;
    return (
      <Tag
        ref={composeRefs(ref, observerRef)}
        className={cx('ts-animated-text', 'ts-numeric', className)}
        {...rest}
      >
        {resolved}
      </Tag>
    );
  }

  if (motionSuppressed) {
    return (
      <Tag
        ref={composeRefs(ref, observerRef)}
        className={cx('ts-animated-text', className)}
        {...rest}
      >
        {text}
      </Tag>
    );
  }

  const tokens = variant === 'split-rise' ? text.split('') : text.split(/(\s+)/);

  return (
    <Tag
      ref={composeRefs(ref, observerRef)}
      aria-label={text}
      data-visible={inView ? 'true' : 'false'}
      className={cx('ts-animated-text', `ts-animated-text--${variant}`, className)}
      {...rest}
    >
      {tokens.map((tok, idx) => {
        if (/^\s+$/.test(tok)) {
          return (
            <span key={`space-${idx}`} aria-hidden="true">
              {tok}
            </span>
          );
        }
        return (
          <span
            key={`tok-${idx}`}
            aria-hidden="true"
            className="ts-animated-text-token"
            style={
              {
                transitionDelay: `${idx * staggerMs}ms`,
              } as CSSProperties
            }
          >
            {tok === ' ' ? '\u00A0' : tok}
          </span>
        );
      })}
    </Tag>
  );
}
