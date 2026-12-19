'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import type { Placement } from '@floating-ui/dom';
import { useControllableState, useId } from '@tessera-ui/hooks';
import { composeRefs } from '@tessera-ui/utils';
import { createPrimitiveContext } from './context.tsx';
import { DismissableLayer } from './dismissable-layer.tsx';
import { computeFloatingPosition } from './floating.ts';
import { FocusScope } from './focus-scope.tsx';
import { Portal, type PortalProps } from './portal.tsx';
import { Presence } from './presence.tsx';
import { Slot } from './slot.tsx';

interface PopoverContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  modal: boolean;
  contentId: string;
  triggerRef: RefObject<HTMLElement | null>;
  anchorRef: RefObject<HTMLElement | null>;
}

const [PopoverProvider, usePopoverContext] = createPrimitiveContext<PopoverContextValue>('Popover');

export interface PopoverProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
  children: ReactNode;
}

export function Popover({
  open,
  defaultOpen = false,
  onOpenChange,
  modal = false,
  children,
}: PopoverProps) {
  const [isOpen, setIsOpen] = useControllableState({
    prop: open,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });
  const contentId = useId();
  const triggerRef = useRef<HTMLElement | null>(null);
  const anchorRef = useRef<HTMLElement | null>(null);

  const value = useMemo<PopoverContextValue>(
    () => ({
      open: isOpen,
      onOpenChange: setIsOpen,
      modal,
      contentId,
      triggerRef,
      anchorRef,
    }),
    [isOpen, setIsOpen, modal, contentId],
  );

  return <PopoverProvider value={value}>{children}</PopoverProvider>;
}

export function PopoverAnchor({
  asChild = false,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { asChild?: boolean; ref?: Ref<HTMLDivElement> }) {
  const ctx = usePopoverContext('PopoverAnchor');
  if (asChild) {
    return (
      <Slot ref={composeRefs(ref as Ref<HTMLElement>, ctx.anchorRef)} {...rest}>
        {children}
      </Slot>
    );
  }
  return (
    <div ref={composeRefs(ref, ctx.anchorRef as Ref<HTMLDivElement>)} {...rest}>
      {children}
    </div>
  );
}

export interface PopoverTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function PopoverTrigger({
  asChild = false,
  onClick,
  children,
  ref,
  ...rest
}: PopoverTriggerProps) {
  const ctx = usePopoverContext('PopoverTrigger');
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) {
      ctx.onOpenChange(!ctx.open);
    }
  };

  const shared = {
    type: 'button' as const,
    'aria-haspopup': 'dialog' as const,
    'aria-expanded': ctx.open,
    'aria-controls': ctx.contentId,
    'data-state': ctx.open ? 'open' : 'closed',
    onClick: handleClick,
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
    <button ref={composeRefs(ref, ctx.triggerRef as Ref<HTMLButtonElement>)} {...shared}>
      {children}
    </button>
  );
}

export function PopoverPortal({ children, container }: PortalProps) {
  const ctx = usePopoverContext('PopoverPortal');
  return (
    <Presence present={ctx.open}>
      {() => <Portal container={container}>{children}</Portal>}
    </Presence>
  );
}

export interface PopoverContentProps extends HTMLAttributes<HTMLDivElement> {
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  ref?: Ref<HTMLDivElement>;
}

export function PopoverContent({
  side = 'bottom',
  align = 'center',
  sideOffset = 6,
  style,
  children,
  ref,
  ...rest
}: PopoverContentProps) {
  const ctx = usePopoverContext('PopoverContent');
  const floatingRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ x: number; y: number; placement: Placement }>({
    x: 0,
    y: 0,
    placement: align === 'center' ? side : (`${side}-${align}` as Placement),
  });

  useEffect(() => {
    if (!ctx.open) return;
    const reference = ctx.anchorRef.current ?? ctx.triggerRef.current;
    const floating = floatingRef.current;
    if (!reference || !floating) return;

    let active = true;
    const placement: Placement = align === 'center' ? side : (`${side}-${align}` as Placement);
    void computeFloatingPosition(reference, floating, { placement, sideOffset }).then((pos) => {
      if (active) {
        setCoords({ x: pos.x, y: pos.y, placement: pos.placement });
      }
    });
    return () => {
      active = false;
    };
  }, [ctx.open, ctx.anchorRef, ctx.triggerRef, side, align, sideOffset]);

  const handleDismiss = useCallback(() => {
    ctx.onOpenChange(false);
  }, [ctx]);

  return (
    <Presence present={ctx.open}>
      {({ ref: presenceRef, dataState }) => (
        <DismissableLayer onDismiss={handleDismiss} ignoredRefs={[ctx.triggerRef]}>
          <FocusScope trapped={ctx.modal} restoreFocus finalFocusRef={ctx.triggerRef}>
            <div
              ref={composeRefs(ref, floatingRef, presenceRef as Ref<HTMLDivElement>)}
              id={ctx.contentId}
              role="dialog"
              data-state={dataState}
              data-side={coords.placement.split('-')[0]}
              tabIndex={-1}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                transform: `translate3d(${Math.round(coords.x)}px, ${Math.round(coords.y)}px, 0)`,
                ...style,
              }}
              {...rest}
            >
              {children}
            </div>
          </FocusScope>
        </DismissableLayer>
      )}
    </Presence>
  );
}

export interface PopoverCloseProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function PopoverClose({
  asChild = false,
  onClick,
  children,
  ref,
  ...rest
}: PopoverCloseProps) {
  const ctx = usePopoverContext('PopoverClose');
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) {
      ctx.onOpenChange(false);
    }
  };

  if (asChild) {
    return (
      <Slot ref={ref as Ref<HTMLElement>} onClick={handleClick} {...rest}>
        {children}
      </Slot>
    );
  }

  return (
    <button ref={ref} type="button" onClick={handleClick} {...rest}>
      {children}
    </button>
  );
}
