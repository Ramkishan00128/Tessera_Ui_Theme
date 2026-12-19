'use client';

import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { useMotionConfig } from '@tessera-ui/motion';
import { cx } from '@tessera-ui/utils';

export interface ParticleCanvasProps extends HTMLAttributes<HTMLDivElement> {
  density?: number;
  maxLinkDistance?: number;
  interactive?: boolean;
  paused?: boolean;
  height?: number;
  disableMotion?: boolean;
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

interface ParticleNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export function ParticleCanvas({
  density = 36,
  maxLinkDistance = 95,
  interactive = true,
  paused = false,
  height = 240,
  disableMotion = false,
  className,
  children,
  ref,
  ...rest
}: ParticleCanvasProps) {
  const { reducedMotion, enabled } = useMotionConfig();
  const staticMode = disableMotion || paused || reducedMotion || !enabled;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const [hiddenByVisibility, setHiddenByVisibility] = useState(false);

  useEffect(() => {
    const onVisibilityChange = () => {
      setHiddenByVisibility(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const count = Math.max(8, Math.min(90, density));
    const nodes: ParticleNode[] = Array.from({ length: count }, (_, idx) => {
      const angle = (idx / count) * Math.PI * 2;
      const speed = 0.25 + (idx % 4) * 0.1;
      return {
        x: ((idx * 73) % 100) / 100,
        y: ((idx * 47) % 100) / 100,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 1.5 + (idx % 3) * 0.6,
      };
    });

    const readTokenColors = () => {
      const styles = window.getComputedStyle(canvas);
      const accent =
        styles.getPropertyValue('--ts-accent-solid').trim() || styles.color || 'currentColor';
      const inkMuted = styles.getPropertyValue('--ts-ink-muted').trim() || accent;
      return { accent, inkMuted };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, rect.width || 480);
      const h = Math.max(1, rect.height || height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    let dims = resize();
    const scaled = nodes.map((n) => ({
      ...n,
      x: n.x * dims.w,
      y: n.y * dims.h,
    }));

    const obs =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            dims = resize();
          })
        : null;
    obs?.observe(canvas);

    let rafId = 0;

    const drawFrame = (advance: boolean) => {
      const { accent, inkMuted } = readTokenColors();
      const { w, h } = dims;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < scaled.length; i += 1) {
        const p = scaled[i]!;
        if (advance) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
          p.x = Math.max(0, Math.min(w, p.x));
          p.y = Math.max(0, Math.min(h, p.y));

          if (interactive && pointerRef.current.active) {
            const dx = pointerRef.current.x - p.x;
            const dy = pointerRef.current.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0 && dist < 110) {
              p.x += (dx / dist) * 0.35;
              p.y += (dy / dist) * 0.35;
            }
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.72;
        ctx.fill();

        for (let j = i + 1; j < scaled.length; j += 1) {
          const q = scaled[j]!;
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < maxLinkDistance) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = inkMuted;
            ctx.globalAlpha = (1 - dist / maxLinkDistance) * 0.28;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    if (staticMode || hiddenByVisibility) {
      drawFrame(false);
    } else {
      const loop = () => {
        drawFrame(true);
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      obs?.disconnect();
    };
  }, [density, height, hiddenByVisibility, interactive, maxLinkDistance, staticMode]);

  return (
    <div
      ref={ref}
      data-motion-reduced={staticMode ? 'true' : undefined}
      className={cx('ts-particle-canvas-wrap', className)}
      style={{ minHeight: `${height}px` }}
      onPointerMove={(e) => {
        if (!interactive || !canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        pointerRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: true,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      {...rest}
    >
      <canvas ref={canvasRef} className="ts-particle-canvas" aria-hidden="true" />
      {children && <div className="ts-particle-canvas-overlay">{children}</div>}
    </div>
  );
}
