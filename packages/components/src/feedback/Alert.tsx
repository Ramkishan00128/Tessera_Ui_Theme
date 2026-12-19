'use client';

import { type HTMLAttributes, type ReactNode, type Ref } from 'react';
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  CloseIcon,
  InfoIcon,
} from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';

export type AlertTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
export type AlertVariant = 'subtle' | 'outline' | 'solid';

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  tone?: AlertTone;
  variant?: AlertVariant;
  icon?: ReactNode | false;
  dismissible?: boolean;
  onDismiss?: () => void;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

const DEFAULT_ICONS: Record<AlertTone, ReactNode> = {
  neutral: <InfoIcon size={17} />,
  info: <InfoIcon size={17} />,
  success: <CheckCircleIcon size={17} />,
  warning: <AlertTriangleIcon size={17} />,
  danger: <AlertCircleIcon size={17} />,
};

export function Alert({
  tone = 'info',
  variant = 'subtle',
  icon,
  dismissible = false,
  onDismiss,
  className,
  children,
  ref,
  ...rest
}: AlertProps) {
  const renderedIcon = icon === false ? null : (icon ?? DEFAULT_ICONS[tone]);

  return (
    <div
      ref={ref}
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
      className={cx('ts-alert', `ts-alert--${tone}`, `ts-alert--${variant}`, className)}
      {...rest}
    >
      {renderedIcon && (
        <span className="ts-alert-icon" aria-hidden="true">
          {renderedIcon}
        </span>
      )}
      <div className="ts-alert-body">{children}</div>
      {dismissible && (
        <button
          type="button"
          aria-label="Dismiss alert"
          className="ts-alert-dismiss"
          onClick={onDismiss}
        >
          <CloseIcon size={14} />
        </button>
      )}
    </div>
  );
}

export function AlertTitle({
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={cx('ts-alert-title', className)} {...rest}>
      {children}
    </div>
  );
}

export function AlertDescription({
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={cx('ts-alert-description', className)} {...rest}>
      {children}
    </div>
  );
}

export function AlertActions({
  className,
  children,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={cx('ts-alert-actions', className)} {...rest}>
      {children}
    </div>
  );
}
