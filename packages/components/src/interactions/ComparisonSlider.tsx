'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { GripVerticalIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';

export interface ComparisonSliderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  before: ReactNode;
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  orientation?: 'horizontal' | 'vertical';
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  ariaLabel?: string;
  ref?: Ref<HTMLDivElement>;
}

export function ComparisonSlider({
  before,
  after,
  beforeLabel = 'Before',
  afterLabel = 'After',
  orientation = 'horizontal',
  value: controlledValue,
  defaultValue = 50,
  onValueChange,
  ariaLabel = 'Comparison split position',
  className,
  ref,
  ...rest
}: ComparisonSliderProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);

  const percent = Math.max(0, Math.min(100, controlledValue ?? uncontrolledValue));

  const setPercent = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(100, Math.round(next)));
      if (controlledValue === undefined) setUncontrolledValue(clamped);
      onValueChange?.(clamped);
    },
    [controlledValue, onValueChange],
  );

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
    };
  }, []);

  const updateFromClientPos = useCallback(
    (clientX: number, clientY: number) => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (orientation === 'vertical') {
        if (rect.height <= 0) return;
        setPercent(((clientY - rect.top) / rect.height) * 100);
      } else {
        if (rect.width <= 0) return;
        setPercent(((clientX - rect.left) / rect.width) * 100);
      }
    },
    [orientation, setPercent],
  );

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    updateFromClientPos(event.clientX, event.clientY);

    const onMove = (e: PointerEvent) => updateFromClientPos(e.clientX, e.clientY);
    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', cleanup);
      dragCleanupRef.current = null;
    };
    dragCleanupRef.current?.();
    dragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', cleanup);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 2;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      setPercent(percent - step);
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      setPercent(percent + step);
    } else if (event.key === 'PageUp') {
      event.preventDefault();
      setPercent(percent + 10);
    } else if (event.key === 'PageDown') {
      event.preventDefault();
      setPercent(percent - 10);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setPercent(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setPercent(100);
    }
  };

  const clipStyle =
    orientation === 'vertical'
      ? { clipPath: `inset(0 0 ${100 - percent}% 0)` }
      : { clipPath: `inset(0 ${100 - percent}% 0 0)` };

  return (
    <div
      ref={(node) => {
        rootRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref && typeof ref === 'object') {
          (ref as { current: HTMLDivElement | null }).current = node;
        }
      }}
      data-orientation={orientation}
      className={cx('ts-comparison-slider', `ts-comparison-slider--${orientation}`, className)}
      onPointerDown={handlePointerDown}
      {...rest}
    >
      <div className="ts-comparison-layer ts-comparison-layer--after">
        {after}
        {afterLabel && (
          <span className="ts-comparison-label ts-comparison-label--after">{afterLabel}</span>
        )}
      </div>

      <div className="ts-comparison-layer ts-comparison-layer--before" style={clipStyle}>
        {before}
        {beforeLabel && (
          <span className="ts-comparison-label ts-comparison-label--before">{beforeLabel}</span>
        )}
      </div>

      <div
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-orientation={orientation}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="ts-comparison-divider"
        style={orientation === 'vertical' ? { top: `${percent}%` } : { left: `${percent}%` }}
        onKeyDown={handleKeyDown}
      >
        <span className="ts-comparison-handle">
          <GripVerticalIcon size={14} />
        </span>
      </div>
    </div>
  );
}
