'use client';

import type gsapLib from 'gsap';
import { useEffect, useRef, useState, type SVGProps } from 'react';
import { cx, isBrowser } from '@tessera-ui/utils';
import { useMotionConfig } from './index.tsx';

export interface GsapModule {
  default: typeof gsapLib;
}

let gsapPromise: Promise<GsapModule> | null = null;

/**
 * Dynamically lazy-loads GSAP only when a timeline-based effect is mounted.
 * Standard components never import `@tessera-ui/motion/gsap`, keeping GSAP out of the main chunk.
 */
export function loadGsap(): Promise<GsapModule> {
  if (!gsapPromise) {
    gsapPromise = import('gsap').catch((err: unknown) => {
      gsapPromise = null;
      throw new Error(
        '[Tessera UI] Optional peer dependency "gsap" is required for @tessera-ui/motion/gsap. Install it with: npm install gsap',
        { cause: err },
      );
    });
  }
  return gsapPromise;
}

export interface UseGsapTimelineOptions {
  enabled?: boolean;
  dependencies?: ReadonlyArray<unknown>;
}

export function useGsapTimeline<T extends HTMLElement>(
  buildTimeline: (gsap: typeof gsapLib, root: T) => void | (() => void),
  options: UseGsapTimelineOptions = {},
) {
  const { enabled = true, dependencies = [] } = options;
  const { reducedMotion, enabled: globalEnabled } = useMotionConfig();
  const scopeRef = useRef<T | null>(null);
  const [ready, setReady] = useState(false);

  const shouldRun = enabled && globalEnabled && !reducedMotion && isBrowser;

  useEffect(() => {
    const root = scopeRef.current;
    if (!root || !shouldRun) {
      return;
    }

    let cancelled = false;
    let ctxRevert: (() => void) | undefined;
    let customCleanup: void | (() => void);

    void loadGsap().then((mod) => {
      if (cancelled || !scopeRef.current) return;
      const gsap = mod.default;
      const ctx = gsap.context(() => {
        customCleanup = buildTimeline(gsap, scopeRef.current!);
      }, scopeRef.current);
      ctxRevert = () => ctx.revert();
      setReady(true);
    });

    return () => {
      cancelled = true;
      if (typeof customCleanup === 'function') {
        customCleanup();
      }
      ctxRevert?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldRun, ...dependencies]);

  return { ref: scopeRef, ready: shouldRun && ready, active: shouldRun };
}

const DEFAULT_SHAPES = [
  'M24,64 C24,36 42,20 64,20 C86,20 104,36 104,64 C104,92 86,108 64,108 C42,108 24,92 24,64 Z',
  'M20,42 C32,16 74,14 96,34 C118,54 110,94 82,106 C54,118 14,96 14,66 C14,54 16,48 20,42 Z',
  'M26,26 C52,18 86,22 102,48 C118,74 96,104 66,108 C36,112 18,86 20,56 C22,40 20,30 26,26 Z',
];

export interface MorphingShapeProps extends SVGProps<SVGSVGElement> {
  shapes?: string[];
  durationSec?: number;
  paused?: boolean;
  disabled?: boolean;
}

export function MorphingShape({
  shapes = DEFAULT_SHAPES,
  durationSec = 2.4,
  paused = false,
  disabled = false,
  className,
  viewBox = '0 0 128 128',
  ...rest
}: MorphingShapeProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const pathRef = useRef<SVGPathElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const isDisabled = disabled || !enabled || reducedMotion || paused;

  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl || isDisabled || !isBrowser || shapes.length < 2) return;

    let cancelled = false;
    let ctxRevert: (() => void) | undefined;

    void loadGsap().then((mod) => {
      if (cancelled || !pathRef.current || !svgRef.current) return;
      const gsap = mod.default;
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ repeat: -1, yoyo: true });
        for (let i = 1; i < shapes.length; i += 1) {
          tl.to(pathEl, {
            attr: { d: shapes[i]! },
            duration: durationSec,
            ease: 'sine.inOut',
          });
        }
        gsap.to(svgRef.current, {
          rotation: 360,
          duration: durationSec * 6,
          repeat: -1,
          ease: 'none',
          transformOrigin: '50% 50%',
        });
      }, svgRef.current);
      ctxRevert = () => ctx.revert();
    });

    return () => {
      cancelled = true;
      ctxRevert?.();
    };
  }, [durationSec, isDisabled, shapes]);

  return (
    <svg
      ref={svgRef}
      viewBox={viewBox}
      data-motion-gsap={isDisabled ? 'static' : 'active'}
      className={cx('ts-morphing-shape', className)}
      {...rest}
    >
      <path ref={pathRef} d={shapes[0]} fill="currentColor" />
    </svg>
  );
}
