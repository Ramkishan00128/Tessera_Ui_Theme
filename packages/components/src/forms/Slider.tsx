'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type Ref,
} from 'react';
import { useControllableState } from '@tessera-ui/hooks';
import { useMotionConfig } from '@tessera-ui/motion';
import { cx, isBrowser, KEYS } from '@tessera-ui/utils';
import { getFormFieldDescribedBy, useFormFieldContext } from './context.ts';

export interface SliderMark {
  value: number;
  label?: string;
}

export interface SliderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  value?: number[];
  defaultValue?: number[];
  onValueChange?: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  marks?: SliderMark[];
  name?: string;
  ref?: Ref<HTMLDivElement>;
}

function clampAndStep(raw: number, min: number, max: number, step: number): number {
  const clamped = Math.max(min, Math.min(max, raw));
  const stepped = Math.round((clamped - min) / step) * step + min;
  const decimals = String(step).includes('.') ? String(step).split('.')[1]!.length : 0;
  return Number(Math.max(min, Math.min(max, stepped)).toFixed(decimals));
}

export function Slider({
  value,
  defaultValue = [50],
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  size = 'md',
  disabled,
  showValue = false,
  formatValue = (v) => String(v),
  marks,
  name,
  className,
  'aria-describedby': ariaDescribedBy,
  ref,
  ...rest
}: SliderProps) {
  const field = useFormFieldContext();
  const isDisabled = Boolean(disabled ?? field?.disabled ?? false);
  const describedBy = getFormFieldDescribedBy(field, ariaDescribedBy);
  const { reducedMotion, enabled } = useMotionConfig();
  const isStatic = reducedMotion || !enabled;

  const [values, setValues] = useControllableState<number[]>({
    prop: value,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const [activeThumb, setActiveThumb] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
    };
  }, []);

  const rangeSpan = Math.max(1, max - min);
  const toPercent = (v: number) => ((v - min) / rangeSpan) * 100;

  const updateThumbValue = useCallback(
    (thumbIndex: number, rawVal: number, baseValues: number[]) => {
      const snapped = clampAndStep(rawVal, min, max, step);
      const next = baseValues.slice();
      next[thumbIndex] = snapped;
      if (next.length > 1) {
        if (thumbIndex === 0 && next[0]! > next[1]!) next[0] = next[1]!;
        if (thumbIndex === 1 && next[1]! < next[0]!) next[1] = next[0]!;
      }
      setValues(next);
    },
    [max, min, setValues, step],
  );

  const clientXToValue = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (!track) return min;
      const rect = track.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      return min + ratio * (max - min);
    },
    [max, min],
  );

  const beginDrag = (thumbIndex: number, startClientX?: number) => {
    if (isDisabled || !isBrowser) return;
    dragCleanupRef.current?.();
    setActiveThumb(thumbIndex);

    if (typeof startClientX === 'number') {
      updateThumbValue(thumbIndex, clientXToValue(startClientX), values);
    }

    const onMove = (e: globalThis.PointerEvent) => {
      updateThumbValue(thumbIndex, clientXToValue(e.clientX), values);
    };
    const cleanup = () => {
      setActiveThumb(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', cleanup);
      window.removeEventListener('pointercancel', cleanup);
      dragCleanupRef.current = null;
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', cleanup);
    window.addEventListener('pointercancel', cleanup);
    dragCleanupRef.current = cleanup;
  };

  const handleTrackPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (isDisabled) return;
    event.preventDefault();
    const clickVal = clientXToValue(event.clientX);
    let nearest = 0;
    let bestDist = Infinity;
    values.forEach((v, idx) => {
      const dist = Math.abs(v - clickVal);
      if (dist < bestDist) {
        bestDist = dist;
        nearest = idx;
      }
    });
    beginDrag(nearest, event.clientX);
  };

  const handleThumbKeyDown = (thumbIdx: number, event: KeyboardEvent<HTMLDivElement>) => {
    if (isDisabled) return;
    const current = values[thumbIdx] ?? min;
    const largeStep = Math.max(step, (max - min) / 10);

    if (event.key === KEYS.ArrowRight || event.key === KEYS.ArrowUp) {
      event.preventDefault();
      updateThumbValue(thumbIdx, current + step, values);
    } else if (event.key === KEYS.ArrowLeft || event.key === KEYS.ArrowDown) {
      event.preventDefault();
      updateThumbValue(thumbIdx, current - step, values);
    } else if (event.key === 'PageUp') {
      event.preventDefault();
      updateThumbValue(thumbIdx, current + largeStep, values);
    } else if (event.key === 'PageDown') {
      event.preventDefault();
      updateThumbValue(thumbIdx, current - largeStep, values);
    } else if (event.key === KEYS.Home) {
      event.preventDefault();
      updateThumbValue(thumbIdx, min, values);
    } else if (event.key === KEYS.End) {
      event.preventDefault();
      updateThumbValue(thumbIdx, max, values);
    }
  };

  const startPct = values.length > 1 ? toPercent(values[0]!) : 0;
  const endPct = values.length > 1 ? toPercent(values[1]!) : toPercent(values[0] ?? min);

  return (
    <div
      ref={ref}
      data-disabled={isDisabled ? '' : undefined}
      data-motion-reduced={isStatic ? 'true' : undefined}
      className={cx(
        'ts-slider-root',
        `ts-slider--${size}`,
        isDisabled && 'ts-slider--disabled',
        className,
      )}
      {...rest}
    >
      <div className="ts-slider-control">
        <div ref={trackRef} className="ts-slider-track" onPointerDown={handleTrackPointerDown}>
          <div
            className="ts-slider-range"
            style={{
              left: `${startPct}%`,
              width: `${Math.max(0, endPct - startPct)}%`,
            }}
          />
          {values.map((val, idx) => (
            <div
              key={idx}
              role="slider"
              tabIndex={isDisabled ? -1 : 0}
              aria-label={
                rest['aria-label'] ??
                (values.length > 1 ? `Slider thumb ${idx + 1}` : 'Slider value')
              }
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={val}
              aria-valuetext={formatValue(val)}
              aria-disabled={isDisabled || undefined}
              aria-describedby={describedBy}
              data-active={activeThumb === idx ? 'true' : undefined}
              className="ts-slider-thumb"
              style={{ left: `${toPercent(val)}%` }}
              onPointerDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                beginDrag(idx);
              }}
              onKeyDown={(e) => handleThumbKeyDown(idx, e)}
            />
          ))}
        </div>
        {showValue && (
          <span className="ts-slider-value ts-text--numeric">
            {values.map((v) => formatValue(v)).join(' – ')}
          </span>
        )}
      </div>

      {marks && marks.length > 0 && (
        <div className="ts-slider-marks">
          {marks.map((mark) => (
            <button
              key={mark.value}
              type="button"
              disabled={isDisabled}
              className="ts-slider-mark"
              style={{ left: `${toPercent(mark.value)}%` }}
              onClick={() => updateThumbValue(0, mark.value, values)}
            >
              {mark.label ?? formatValue(mark.value)}
            </button>
          ))}
        </div>
      )}
      {name ? <input type="hidden" name={name} value={values.join(',')} /> : null}
    </div>
  );
}
