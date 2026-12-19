'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import type { Placement } from '@floating-ui/dom';
import { useControllableState, useId } from '@tessera-ui/hooks';
import { composeRefs, KEYS } from '@tessera-ui/utils';
import { createPrimitiveContext } from './context.tsx';
import { computeFloatingPosition } from './floating.ts';
import { Portal, type PortalProps } from './portal.tsx';
import { Presence } from './presence.tsx';
import { Slot } from './slot.tsx';

interface TooltipConfigContextValue {
  delayDuration: number;
}

const TooltipConfigContext = createContext<TooltipConfigContextValue>({ delayDuration: 350 });

export function TooltipProvider({
  delayDuration = 350,
  children,
}: {
  delayDuration?: number;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ delayDuration }), [delayDuration]);
  return <TooltipConfigContext.Provider value={value}>{children}</TooltipConfigContext.Provider>;
}

interface TooltipContextValue {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  tooltipId: string;
  triggerRef: RefObject<HTMLElement | null>;
}

const [TooltipRootProvider, useTooltipContext] =
  createPrimitiveContext<TooltipContextValue>('Tooltip');

export interface TooltipProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  delayDuration?: number;
  children: ReactNode;
}

export function Tooltip({
  open,
  defaultOpen = false,
  onOpenChange,
  delayDuration,
  children,
}: TooltipProps) {
  const providerConfig = useContext(TooltipConfigContext);
  const resolvedDelay = delayDuration ?? providerConfig.delayDuration;

  const [isOpen, setIsOpen] = useControllableState({
    prop: open,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });

  const tooltipId = useId();
  const triggerRef = useRef<HTMLElement | null>(null);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (timerRef.current !== undefined) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === KEYS.Escape) {
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setIsOpen]);

  const value = useMemo<TooltipContextValue>(
    () => ({
      open: isOpen,
      onOpen: () => {
        if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
        if (resolvedDelay <= 0) {
          setIsOpen(true);
        } else {
          timerRef.current = window.setTimeout(() => setIsOpen(true), resolvedDelay);
        }
      },
      onClose: () => {
        if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
        setIsOpen(false);
      },
      tooltipId,
      triggerRef,
    }),
    [isOpen, resolvedDelay, setIsOpen, tooltipId],
  );

  return <TooltipRootProvider value={value}>{children}</TooltipRootProvider>;
}

export interface TooltipTriggerProps extends HTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function TooltipTrigger({
  asChild = false,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  children,
  ref,
  ...rest
}: TooltipTriggerProps) {
  const ctx = useTooltipContext('TooltipTrigger');

  const shared = {
    'aria-describedby': ctx.open ? ctx.tooltipId : undefined,
    'data-state': ctx.open ? 'open' : 'closed',
    onPointerEnter: (event: PointerEvent<HTMLButtonElement>) => {
      onPointerEnter?.(event);
      ctx.onOpen();
    },
    onPointerLeave: (event: PointerEvent<HTMLButtonElement>) => {
      onPointerLeave?.(event);
      ctx.onClose();
    },
    onFocus: (event: FocusEvent<HTMLButtonElement>) => {
      onFocus?.(event);
      ctx.onOpen();
    },
    onBlur: (event: FocusEvent<HTMLButtonElement>) => {
      onBlur?.(event);
      ctx.onClose();
    },
    ...rest,
  };

  if (asChild) {
    return (
      <Slot ref={composeRefs(ref as Ref<HTMLElement>, ctx.triggerRef)} {...shared}>
        {children}
      </Slot>
    );
  }

  return (
    <button
      ref={composeRefs(ref, ctx.triggerRef as Ref<HTMLButtonElement>)}
      type="button"
      {...shared}
    >
      {children}
    </button>
  );
}

export function TooltipPortal({ children, container }: PortalProps) {
  const ctx = useTooltipContext('TooltipPortal');
  return (
    <Presence present={ctx.open}>
      {() => <Portal container={container}>{children}</Portal>}
    </Presence>
  );
}

export interface TooltipContentProps extends HTMLAttributes<HTMLDivElement> {
  side?: 'top' | 'right' | 'bottom' | 'left';
  sideOffset?: number;
  ref?: Ref<HTMLDivElement>;
}

export function TooltipContent({
  side = 'top',
  sideOffset = 6,
  style,
  children,
  ref,
  ...rest
}: TooltipContentProps) {
  const ctx = useTooltipContext('TooltipContent');
  const floatingRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ x: number; y: number; placement: Placement }>({
    x: 0,
    y: 0,
    placement: side,
  });

  useEffect(() => {
    if (!ctx.open) return;
    const reference = ctx.triggerRef.current;
    const floating = floatingRef.current;
    if (!reference || !floating) return;

    let active = true;
    void computeFloatingPosition(reference, floating, { placement: side, sideOffset }).then(
      (pos) => {
        if (active) setCoords({ x: pos.x, y: pos.y, placement: pos.placement });
      },
    );
    return () => {
      active = false;
    };
  }, [ctx.open, ctx.triggerRef, side, sideOffset]);

  return (
    <Presence present={ctx.open}>
      {({ ref: presenceRef, dataState }) => (
        <div
          ref={composeRefs(ref, floatingRef, presenceRef as Ref<HTMLDivElement>)}
          id={ctx.tooltipId}
          role="tooltip"
          data-state={dataState}
          data-side={coords.placement.split('-')[0]}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            transform: `translate3d(${Math.round(coords.x)}px, ${Math.round(coords.y)}px, 0)`,
            pointerEvents: 'none',
            ...style,
          }}
          {...rest}
        >
          {children}
        </div>
      )}
    </Presence>
  );
}
