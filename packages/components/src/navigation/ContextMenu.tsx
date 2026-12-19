'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import { useControllableState, useId } from '@tessera-ui/hooks';
import { toMotionCssVars, useMotionConfig } from '@tessera-ui/motion';
import { DismissableLayer, FocusScope, Portal, Presence } from '@tessera-ui/primitives';
import { composeRefs, cx, isActivationKey, KEYS, wrapIndex } from '@tessera-ui/utils';

interface ContextMenuContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  point: { x: number; y: number };
  setPoint: (point: { x: number; y: number }) => void;
  contentId: string;
  triggerRef: RefObject<HTMLDivElement | null>;
}

const ContextMenuContext = createContext<ContextMenuContextValue | null>(null);

function useContextMenu(name: string) {
  const ctx = useContext(ContextMenuContext);
  if (!ctx) throw new Error(`${name} must be rendered inside <ContextMenu>`);
  return ctx;
}

export interface ContextMenuProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}

export function ContextMenu({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
}: ContextMenuProps) {
  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });
  const [point, setPoint] = useState({ x: 0, y: 0 });
  const contentId = useId();
  const triggerRef = useRef<HTMLDivElement | null>(null);

  const ctx = useMemo<ContextMenuContextValue>(
    () => ({ open, setOpen, point, setPoint, contentId, triggerRef }),
    [open, setOpen, point, contentId],
  );

  return <ContextMenuContext.Provider value={ctx}>{children}</ContextMenuContext.Provider>;
}

export function ContextMenuTrigger({
  className,
  onContextMenu,
  onKeyDown,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  const ctx = useContextMenu('ContextMenuTrigger');

  return (
    <div
      ref={composeRefs(ref, ctx.triggerRef)}
      tabIndex={0}
      aria-haspopup="menu"
      aria-expanded={ctx.open}
      aria-controls={ctx.contentId}
      className={cx('ts-context-menu-trigger', className)}
      onContextMenu={(e: MouseEvent<HTMLDivElement>) => {
        onContextMenu?.(e);
        if (e.defaultPrevented) return;
        e.preventDefault();
        ctx.setPoint({
          x: e.clientX + window.scrollX,
          y: e.clientY + window.scrollY,
        });
        ctx.setOpen(true);
      }}
      onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(e);
        if (e.defaultPrevented) return;
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          const rect = e.currentTarget.getBoundingClientRect();
          ctx.setPoint({
            x: rect.left + rect.width / 2 + window.scrollX,
            y: rect.top + rect.height / 2 + window.scrollY,
          });
          ctx.setOpen(true);
        }
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export function ContextMenuContent({
  className,
  style,
  onKeyDown,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  const ctx = useContextMenu('ContextMenuContent');
  const panelRef = useRef<HTMLDivElement | null>(null);
  const motionCtx = useMotionConfig();
  const resolved = motionCtx.resolvePreset('popoverOrigin');
  const isStatic = resolved.disabled || resolved.reducedMotion;

  const close = useCallback(() => {
    ctx.setOpen(false);
  }, [ctx]);

  useEffect(() => {
    if (!ctx.open) return;
    const raf = window.requestAnimationFrame(() => {
      const first = panelRef.current?.querySelector<HTMLElement>(
        '[role="menuitem"]:not([aria-disabled="true"])',
      );
      first?.focus();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [ctx.open]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const panel = panelRef.current;
    if (!panel) return;
    const items = Array.from(
      panel.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])'),
    );
    const currentIdx = items.findIndex((el) => el === document.activeElement);

    if (event.key === KEYS.ArrowDown) {
      event.preventDefault();
      items[wrapIndex(currentIdx + 1, items.length, true)]?.focus();
    } else if (event.key === KEYS.ArrowUp) {
      event.preventDefault();
      items[wrapIndex((currentIdx === -1 ? 0 : currentIdx) - 1, items.length, true)]?.focus();
    } else if (event.key === KEYS.Home) {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === KEYS.End) {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === KEYS.Escape) {
      event.preventDefault();
      close();
      ctx.triggerRef.current?.focus();
    }
  };

  return (
    <Presence present={ctx.open}>
      {({ ref: presenceRef, dataState }) => (
        <Portal>
          <DismissableLayer onDismiss={close}>
            <FocusScope trapped={false} restoreFocus finalFocusRef={ctx.triggerRef}>
              <div
                ref={composeRefs(ref, panelRef, presenceRef as Ref<HTMLDivElement>)}
                id={ctx.contentId}
                role="menu"
                data-state={dataState}
                data-motion-preset={isStatic ? undefined : 'popoverOrigin'}
                tabIndex={-1}
                className={cx('ts-dropdown-content ts-context-menu-content', className)}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  transform: `translate3d(${Math.round(ctx.point.x)}px, ${Math.round(ctx.point.y)}px, 0)`,
                  ...(isStatic ? undefined : toMotionCssVars(resolved)),
                  ...style,
                }}
                onKeyDown={handleKeyDown}
                {...rest}
              >
                {children}
              </div>
            </FocusScope>
          </DismissableLayer>
        </Portal>
      )}
    </Presence>
  );
}

export interface ContextMenuItemProps extends HTMLAttributes<HTMLDivElement> {
  disabled?: boolean;
  onSelect?: () => void;
  ref?: Ref<HTMLDivElement>;
}

export function ContextMenuItem({
  disabled = false,
  onSelect,
  onClick,
  onKeyDown,
  className,
  children,
  ref,
  ...rest
}: ContextMenuItemProps) {
  const ctx = useContextMenu('ContextMenuItem');

  const activate = () => {
    if (disabled) return;
    onSelect?.();
    ctx.setOpen(false);
  };

  return (
    <div
      ref={ref}
      role="menuitem"
      tabIndex={disabled ? undefined : -1}
      aria-disabled={disabled || undefined}
      data-disabled={disabled ? '' : undefined}
      className={cx('ts-dropdown-item', disabled && 'ts-dropdown-item--disabled', className)}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) activate();
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (!e.defaultPrevented && isActivationKey(e.key)) {
          e.preventDefault();
          activate();
        }
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export function ContextMenuLabel({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return <div ref={ref} className={cx('ts-dropdown-label', className)} {...rest} />;
}

export function ContextMenuSeparator({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      role="separator"
      aria-orientation="horizontal"
      className={cx('ts-dropdown-separator', className)}
      {...rest}
    />
  );
}

export function ContextMenuShortcut({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { ref?: Ref<HTMLSpanElement> }) {
  return <span ref={ref} className={cx('ts-menu-shortcut', className)} {...rest} />;
}
