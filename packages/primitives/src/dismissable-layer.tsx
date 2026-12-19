'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react';
import { useIsomorphicLayoutEffect } from '@tessera-ui/hooks';

interface LayerRecord {
  id: symbol;
  depth: number;
}

const layerStack: LayerRecord[] = [];
const LayerDepthContext = createContext(0);

export interface DismissableLayerProps {
  onDismiss?: () => void;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onInteractOutside?: (event: PointerEvent) => void;
  disableEscape?: boolean;
  disableOutsidePointer?: boolean;
  ignoredRefs?: Array<RefObject<HTMLElement | null>>;
  children: ReactNode;
}

export function DismissableLayer({
  onDismiss,
  onEscapeKeyDown,
  onInteractOutside,
  disableEscape = false,
  disableOutsidePointer = false,
  ignoredRefs,
  children,
}: DismissableLayerProps) {
  const depth = useContext(LayerDepthContext);
  const layerRef = useRef<HTMLDivElement>(null);
  const onDismissRef = useRef(onDismiss);
  const onEscapeRef = useRef(onEscapeKeyDown);
  const onOutsideRef = useRef(onInteractOutside);
  const ignoredRef = useRef(ignoredRefs);

  useIsomorphicLayoutEffect(() => {
    onDismissRef.current = onDismiss;
    onEscapeRef.current = onEscapeKeyDown;
    onOutsideRef.current = onInteractOutside;
    ignoredRef.current = ignoredRefs;
  });

  useEffect(() => {
    const record: LayerRecord = { id: Symbol('tessera-layer'), depth };
    layerStack.push(record);

    const isTopmost = () => {
      let top = layerStack[0];
      for (const item of layerStack) {
        if (!top || item.depth >= top.depth) {
          top = item;
        }
      }
      return top?.id === record.id;
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (disableEscape || event.key !== 'Escape' || !isTopmost()) return;
      event.stopPropagation();
      onEscapeRef.current?.(event);
      if (!event.defaultPrevented) {
        onDismissRef.current?.();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (disableOutsidePointer || !isTopmost()) return;
      const el = layerRef.current;
      if (!(event.target instanceof Node)) return;
      if (el && el.contains(event.target)) return;
      if (ignoredRef.current?.some((ref) => ref.current?.contains(event.target as Node))) return;
      onOutsideRef.current?.(event);
      if (!event.defaultPrevented) {
        onDismissRef.current?.();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown, true);

    return () => {
      const idx = layerStack.indexOf(record);
      if (idx !== -1) layerStack.splice(idx, 1);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown, true);
    };
  }, [depth, disableEscape, disableOutsidePointer]);

  return (
    <LayerDepthContext.Provider value={depth + 1}>
      <div ref={layerRef} data-tessera-dismissable="">
        {children}
      </div>
    </LayerDepthContext.Provider>
  );
}
