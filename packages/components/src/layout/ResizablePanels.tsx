'use client';

import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { cx, isBrowser, KEYS } from '@tessera-ui/utils';

interface ResizableContextValue {
  direction: 'horizontal' | 'vertical';
  sizes: number[];
  startDrag: (handleIndex: number, clientPos: number) => void;
  stepResize: (handleIndex: number, delta: number) => void;
  setToEdge: (handleIndex: number, edge: 'start' | 'end') => void;
  minSizes: number[];
  maxSizes: number[];
}

const ResizableContext = createContext<ResizableContextValue | null>(null);

export interface ResizablePanelGroupProps extends HTMLAttributes<HTMLDivElement> {
  direction?: 'horizontal' | 'vertical';
  defaultSizes?: number[];
  onSizesChange?: (sizes: number[]) => void;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export interface ResizablePanelProps extends HTMLAttributes<HTMLDivElement> {
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  /** Internal index injected by ResizablePanelGroup */
  panelIndex?: number;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export interface ResizableHandleProps extends HTMLAttributes<HTMLDivElement> {
  withHandle?: boolean;
  /** Internal handle index injected by ResizablePanelGroup */
  handleIndex?: number;
  ref?: Ref<HTMLDivElement>;
}

export function ResizablePanelGroup({
  direction = 'horizontal',
  defaultSizes,
  onSizesChange,
  className,
  children,
  ref,
  ...rest
}: ResizablePanelGroupProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const childArray = Children.toArray(children);

  const panelsMeta: Array<{ defaultSize?: number; minSize: number; maxSize: number }> = [];
  for (const child of childArray) {
    if (isValidElement<ResizablePanelProps>(child) && child.type === ResizablePanel) {
      panelsMeta.push({
        defaultSize: child.props.defaultSize,
        minSize: child.props.minSize ?? 15,
        maxSize: child.props.maxSize ?? 85,
      });
    }
  }

  const panelCount = Math.max(1, panelsMeta.length);
  const initialSizes = (() => {
    if (defaultSizes && defaultSizes.length === panelCount) return defaultSizes;
    const explicit = panelsMeta.map((p) => p.defaultSize);
    if (explicit.every((s): s is number => typeof s === 'number')) {
      const sum = explicit.reduce((acc, s) => acc + s, 0) || 100;
      return explicit.map((s) => (s / sum) * 100);
    }
    const even = 100 / panelCount;
    return Array.from({ length: panelCount }, () => even);
  })();

  const [sizes, setSizes] = useState<number[]>(initialSizes);
  const sizesRef = useRef(sizes);
  useEffect(() => {
    sizesRef.current = sizes;
  }, [sizes]);

  const { minSizes, maxSizes } = useMemo(
    () => ({
      minSizes: panelsMeta.map((p) => p.minSize),
      maxSizes: panelsMeta.map((p) => p.maxSize),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [childArray.length],
  );

  const applyDelta = useCallback(
    (handleIdx: number, deltaPercent: number, baseSizes: number[]) => {
      const leftIdx = handleIdx;
      const rightIdx = handleIdx + 1;
      if (leftIdx < 0 || rightIdx >= baseSizes.length) return baseSizes;

      const pairTotal = baseSizes[leftIdx]! + baseSizes[rightIdx]!;
      const leftMin = minSizes[leftIdx] ?? 15;
      const leftMax = Math.min(maxSizes[leftIdx] ?? 85, pairTotal - (minSizes[rightIdx] ?? 15));
      const nextLeft = Math.max(leftMin, Math.min(leftMax, baseSizes[leftIdx]! + deltaPercent));
      const nextRight = pairTotal - nextLeft;

      const updated = baseSizes.slice();
      updated[leftIdx] = Number(nextLeft.toFixed(2));
      updated[rightIdx] = Number(nextRight.toFixed(2));
      return updated;
    },
    [maxSizes, minSizes],
  );

  const dragCleanupRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
    };
  }, []);

  const startDrag = useCallback(
    (handleIdx: number, startPos: number) => {
      if (!isBrowser || !containerRef.current) return;
      dragCleanupRef.current?.();

      const rect = containerRef.current.getBoundingClientRect();
      const totalPx = Math.max(100, direction === 'horizontal' ? rect.width : rect.height);
      const startSizes = sizesRef.current.slice();

      const onMove = (event: globalThis.PointerEvent) => {
        const currentPos = direction === 'horizontal' ? event.clientX : event.clientY;
        const deltaPct = ((currentPos - startPos) / totalPx) * 100;
        const next = applyDelta(handleIdx, deltaPct, startSizes);
        setSizes(next);
        onSizesChange?.(next);
      };

      const cleanup = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', cleanup);
        window.removeEventListener('pointercancel', cleanup);
        dragCleanupRef.current = null;
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', cleanup);
      window.addEventListener('pointercancel', cleanup);
      dragCleanupRef.current = cleanup;
    },
    [applyDelta, direction, onSizesChange],
  );

  const stepResize = useCallback(
    (handleIdx: number, delta: number) => {
      setSizes((prev) => {
        const next = applyDelta(handleIdx, delta, prev);
        onSizesChange?.(next);
        return next;
      });
    },
    [applyDelta, onSizesChange],
  );

  const setToEdge = useCallback(
    (handleIdx: number, edge: 'start' | 'end') => {
      setSizes((prev) => {
        const next = applyDelta(handleIdx, edge === 'start' ? -100 : 100, prev);
        onSizesChange?.(next);
        return next;
      });
    },
    [applyDelta, onSizesChange],
  );

  const enhancedChildren = childArray.map((child, idx) => {
    if (!isValidElement(child)) return child;
    if (child.type === ResizablePanel) {
      const pIdx = childArray
        .slice(0, idx)
        .filter((c) => isValidElement(c) && c.type === ResizablePanel).length;
      return cloneElement(child as ReactElement<ResizablePanelProps>, {
        panelIndex: pIdx,
      });
    }
    if (child.type === ResizableHandle) {
      const hIdx = childArray
        .slice(0, idx)
        .filter((c) => isValidElement(c) && c.type === ResizableHandle).length;
      return cloneElement(child as ReactElement<ResizableHandleProps>, {
        handleIndex: hIdx,
      });
    }
    return child;
  });

  return (
    <ResizableContext.Provider
      value={{ direction, sizes, startDrag, stepResize, setToEdge, minSizes, maxSizes }}
    >
      <div
        ref={(node) => {
          containerRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref && typeof ref === 'object') {
            (ref as { current: HTMLDivElement | null }).current = node;
          }
        }}
        data-panel-group-direction={direction}
        className={cx('ts-resizable-group', `ts-resizable-group--${direction}`, className)}
        {...rest}
      >
        {enhancedChildren}
      </div>
    </ResizableContext.Provider>
  );
}

export function ResizablePanel({
  panelIndex = 0,
  defaultSize: _default,
  minSize: _min,
  maxSize: _max,
  className,
  style,
  children,
  ref,
  ...rest
}: ResizablePanelProps) {
  const ctx = useContext(ResizableContext);
  const size = ctx?.sizes[panelIndex] ?? 50;

  return (
    <div
      ref={ref}
      className={cx('ts-resizable-panel', className)}
      style={{
        flex: `0 0 ${size}%`,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export function ResizableHandle({
  withHandle = true,
  handleIndex = 0,
  className,
  onPointerDown,
  onKeyDown,
  ref,
  ...rest
}: ResizableHandleProps) {
  const ctx = useContext(ResizableContext);
  const direction = ctx?.direction ?? 'horizontal';
  const currentValue = Math.round(ctx?.sizes[handleIndex] ?? 50);
  const minVal = ctx?.minSizes[handleIndex] ?? 15;
  const maxVal = ctx?.maxSizes[handleIndex] ?? 85;

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event);
    if (event.defaultPrevented || !ctx) return;
    event.preventDefault();
    const pos = direction === 'horizontal' ? event.clientX : event.clientY;
    ctx.startDrag(handleIndex, pos);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !ctx) return;
    const step = event.shiftKey ? 10 : 4;
    if (
      (direction === 'horizontal' && event.key === KEYS.ArrowLeft) ||
      (direction === 'vertical' && event.key === KEYS.ArrowUp)
    ) {
      event.preventDefault();
      ctx.stepResize(handleIndex, -step);
    } else if (
      (direction === 'horizontal' && event.key === KEYS.ArrowRight) ||
      (direction === 'vertical' && event.key === KEYS.ArrowDown)
    ) {
      event.preventDefault();
      ctx.stepResize(handleIndex, step);
    } else if (event.key === KEYS.Home) {
      event.preventDefault();
      ctx.setToEdge(handleIndex, 'start');
    } else if (event.key === KEYS.End) {
      event.preventDefault();
      ctx.setToEdge(handleIndex, 'end');
    }
  };

  return (
    <div
      ref={ref}
      role="separator"
      tabIndex={0}
      aria-orientation={direction === 'horizontal' ? 'vertical' : 'horizontal'}
      aria-label="Resize panels"
      aria-valuemin={minVal}
      aria-valuemax={maxVal}
      aria-valuenow={currentValue}
      data-panel-resize-handle-direction={direction}
      className={cx('ts-resizable-handle', `ts-resizable-handle--${direction}`, className)}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {withHandle && <span className="ts-resizable-grip" aria-hidden="true" />}
    </div>
  );
}
