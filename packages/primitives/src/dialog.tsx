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
import { warnInDev } from '@tessera-ui/core';
import { useControllableState, useId, useScrollLock } from '@tessera-ui/hooks';
import { composeRefs } from '@tessera-ui/utils';
import { createPrimitiveContext } from './context.tsx';
import { DismissableLayer } from './dismissable-layer.tsx';
import { FocusScope } from './focus-scope.tsx';
import { Portal, type PortalProps } from './portal.tsx';
import { Presence } from './presence.tsx';
import { Slot } from './slot.tsx';

interface DialogContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  modal: boolean;
  contentId: string;
  titleId: string;
  descriptionId: string;
  hasTitle: boolean;
  setHasTitle: (present: boolean) => void;
  hasDescription: boolean;
  setHasDescription: (present: boolean) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

const [DialogProvider, useDialogContext] = createPrimitiveContext<DialogContextValue>('Dialog');

export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
  children: ReactNode;
}

export function Dialog({
  open,
  defaultOpen = false,
  onOpenChange,
  modal = true,
  children,
}: DialogProps) {
  const [isOpen, setIsOpen] = useControllableState({
    prop: open,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });

  const contentId = useId();
  const titleId = useId();
  const descriptionId = useId();
  const [hasTitle, setHasTitle] = useState(false);
  const [hasDescription, setHasDescription] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const value = useMemo<DialogContextValue>(
    () => ({
      open: isOpen,
      onOpenChange: setIsOpen,
      modal,
      contentId,
      titleId,
      descriptionId,
      hasTitle,
      setHasTitle,
      hasDescription,
      setHasDescription,
      triggerRef,
    }),
    [isOpen, setIsOpen, modal, contentId, titleId, descriptionId, hasTitle, hasDescription],
  );

  return <DialogProvider value={value}>{children}</DialogProvider>;
}

export interface DialogTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function DialogTrigger({
  asChild = false,
  onClick,
  children,
  ref,
  ...rest
}: DialogTriggerProps) {
  const ctx = useDialogContext('DialogTrigger');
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
    <button ref={composeRefs(ref, ctx.triggerRef)} {...shared}>
      {children}
    </button>
  );
}

export function DialogPortal({ children, container }: PortalProps) {
  const ctx = useDialogContext('DialogPortal');
  return (
    <Presence present={ctx.open}>
      {() => <Portal container={container}>{children}</Portal>}
    </Presence>
  );
}

export interface DialogOverlayProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}

export function DialogOverlay({ children, ref, ...rest }: DialogOverlayProps) {
  const ctx = useDialogContext('DialogOverlay');
  return (
    <Presence present={ctx.open}>
      {({ ref: presenceRef, dataState }) => (
        <div
          ref={composeRefs(ref, presenceRef as Ref<HTMLDivElement>)}
          data-state={dataState}
          aria-hidden="true"
          {...rest}
        >
          {children}
        </div>
      )}
    </Presence>
  );
}

export interface DialogContentProps extends HTMLAttributes<HTMLDivElement> {
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onInteractOutside?: (event: PointerEvent) => void;
  initialFocusRef?: RefObject<HTMLElement | null>;
  finalFocusRef?: RefObject<HTMLElement | null>;
  ref?: Ref<HTMLDivElement>;
}

export function DialogContent({
  onEscapeKeyDown,
  onInteractOutside,
  initialFocusRef,
  finalFocusRef,
  children,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...rest
}: DialogContentProps) {
  const ctx = useDialogContext('DialogContent');
  useScrollLock(ctx.open && ctx.modal);

  useEffect(() => {
    if (
      ctx.open &&
      !ctx.hasTitle &&
      !ariaLabel &&
      !ariaLabelledBy &&
      typeof document !== 'undefined' &&
      !document.getElementById(ctx.titleId)
    ) {
      warnInDev(
        'DialogContent',
        'DialogContent requires a <DialogTitle>, aria-label, or aria-labelledby for screen reader accessibility.',
      );
    }
  }, [ctx.open, ctx.hasTitle, ctx.titleId, ariaLabel, ariaLabelledBy]);

  const handleDismiss = useCallback(() => {
    ctx.onOpenChange(false);
  }, [ctx]);

  return (
    <Presence present={ctx.open}>
      {({ ref: presenceRef, dataState }) => (
        <DismissableLayer
          onDismiss={handleDismiss}
          onEscapeKeyDown={onEscapeKeyDown}
          onInteractOutside={onInteractOutside}
          disableOutsidePointer={!ctx.modal}
        >
          <FocusScope
            trapped={ctx.modal}
            restoreFocus
            initialFocusRef={initialFocusRef}
            finalFocusRef={finalFocusRef ?? ctx.triggerRef}
          >
            <div
              ref={composeRefs(ref, presenceRef as Ref<HTMLDivElement>)}
              id={ctx.contentId}
              role="dialog"
              aria-modal={ctx.modal ? true : undefined}
              aria-label={ariaLabel}
              aria-labelledby={ariaLabelledBy ?? (ctx.hasTitle ? ctx.titleId : undefined)}
              aria-describedby={ctx.hasDescription ? ctx.descriptionId : undefined}
              data-state={dataState}
              tabIndex={-1}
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

export function DialogTitle({
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLHeadingElement> & { ref?: Ref<HTMLHeadingElement> }) {
  const ctx = useDialogContext('DialogTitle');
  const setHasTitle = ctx.setHasTitle;

  useEffect(() => {
    setHasTitle(true);
    return () => setHasTitle(false);
  }, [setHasTitle]);

  return (
    <h2 ref={ref} id={ctx.titleId} {...rest}>
      {children}
    </h2>
  );
}

export function DialogDescription({
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLParagraphElement> & { ref?: Ref<HTMLParagraphElement> }) {
  const ctx = useDialogContext('DialogDescription');
  const setHasDescription = ctx.setHasDescription;

  useEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);

  return (
    <p ref={ref} id={ctx.descriptionId} {...rest}>
      {children}
    </p>
  );
}

export interface DialogCloseProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function DialogClose({
  asChild = false,
  onClick,
  children,
  ref,
  ...rest
}: DialogCloseProps) {
  const ctx = useDialogContext('DialogClose');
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
