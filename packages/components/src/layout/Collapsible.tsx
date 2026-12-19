'use client';

import {
  createContext,
  useContext,
  useMemo,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { useControllableState, useId } from '@tessera-ui/hooks';
import { ChevronDownIcon } from '@tessera-ui/icons';
import { toMotionCssVars, useMotionConfig } from '@tessera-ui/motion';
import { cx } from '@tessera-ui/utils';

interface CollapsibleContextValue {
  open: boolean;
  setOpen: (next: boolean) => void;
  disabled: boolean;
  triggerId: string;
  contentId: string;
}

const CollapsibleContext = createContext<CollapsibleContextValue | null>(null);

export interface CollapsibleProps extends HTMLAttributes<HTMLDivElement> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function Collapsible({
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  className,
  children,
  ref,
  ...rest
}: CollapsibleProps) {
  const [isOpen, setIsOpen] = useControllableState({
    prop: open,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });
  const triggerId = useId();
  const contentId = useId();

  const ctx = useMemo<CollapsibleContextValue>(
    () => ({
      open: isOpen,
      setOpen: setIsOpen,
      disabled,
      triggerId,
      contentId,
    }),
    [isOpen, setIsOpen, disabled, triggerId, contentId],
  );

  return (
    <CollapsibleContext.Provider value={ctx}>
      <div
        ref={ref}
        data-state={isOpen ? 'open' : 'closed'}
        data-disabled={disabled ? '' : undefined}
        className={cx('ts-collapsible', className)}
        {...rest}
      >
        {children}
      </div>
    </CollapsibleContext.Provider>
  );
}

export interface CollapsibleTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  showChevron?: boolean;
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
}

export function CollapsibleTrigger({
  showChevron = true,
  className,
  onClick,
  children,
  ref,
  ...rest
}: CollapsibleTriggerProps) {
  const ctx = useContext(CollapsibleContext);
  if (!ctx) throw new Error('CollapsibleTrigger must be used inside Collapsible');

  return (
    <button
      ref={ref}
      id={ctx.triggerId}
      type="button"
      disabled={ctx.disabled}
      aria-expanded={ctx.open}
      aria-controls={ctx.contentId}
      data-state={ctx.open ? 'open' : 'closed'}
      className={cx('ts-collapsible-trigger', className)}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && !ctx.disabled) {
          ctx.setOpen(!ctx.open);
        }
      }}
      {...rest}
    >
      <span className="ts-collapsible-trigger-label">{children}</span>
      {showChevron && (
        <ChevronDownIcon size={16} className="ts-collapsible-chevron" aria-hidden="true" />
      )}
    </button>
  );
}

export interface CollapsibleContentProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function CollapsibleContent({
  className,
  style,
  children,
  ref,
  ...rest
}: CollapsibleContentProps) {
  const ctx = useContext(CollapsibleContext);
  if (!ctx) throw new Error('CollapsibleContent must be used inside Collapsible');

  const motionCtx = useMotionConfig();
  const resolved = motionCtx.resolvePreset('accordionExpand');
  const isStatic = resolved.disabled || resolved.reducedMotion;

  return (
    <div
      ref={ref}
      id={ctx.contentId}
      role="region"
      aria-labelledby={ctx.triggerId}
      aria-hidden={!ctx.open}
      data-state={ctx.open ? 'open' : 'closed'}
      data-motion-reduced={isStatic ? 'true' : undefined}
      className={cx(
        'ts-collapsible-content',
        ctx.open && 'ts-collapsible-content--open',
        className,
      )}
      style={{
        ...(isStatic ? undefined : toMotionCssVars(resolved)),
        ...style,
      }}
      {...rest}
    >
      <div className="ts-collapsible-inner">{children}</div>
    </div>
  );
}
