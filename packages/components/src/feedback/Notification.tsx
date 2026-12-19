'use client';

import { type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { CloseIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';

export type NotificationTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface NotificationProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  timestamp?: string;
  tone?: NotificationTone;
  unread?: boolean;
  avatar?: ReactNode;
  action?: ReactNode;
  onDismiss?: () => void;
  onMarkRead?: () => void;
  ref?: Ref<HTMLDivElement>;
}

export function Notification({
  title,
  description,
  timestamp,
  tone = 'neutral',
  unread = false,
  avatar,
  action,
  onDismiss,
  onMarkRead,
  className,
  ...rest
}: NotificationProps) {
  return (
    <div
      data-unread={unread ? 'true' : undefined}
      className={cx(
        'ts-notification',
        `ts-notification--${tone}`,
        unread && 'ts-notification--unread',
        className,
      )}
      {...rest}
    >
      {avatar && <div className="ts-notification-media">{avatar}</div>}
      <div className="ts-notification-content">
        <div className="ts-notification-head">
          <span className="ts-notification-title">{title}</span>
          {timestamp && <span className="ts-notification-time ts-text--numeric">{timestamp}</span>}
        </div>
        {description && <p className="ts-notification-desc">{description}</p>}
        {(action || (unread && onMarkRead)) && (
          <div className="ts-notification-actions">
            {action}
            {unread && onMarkRead && (
              <button type="button" className="ts-notification-link" onClick={onMarkRead}>
                Mark as read
              </button>
            )}
          </div>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          aria-label={`Dismiss ${title}`}
          className="ts-notification-dismiss"
          onClick={onDismiss}
        >
          <CloseIcon size={14} />
        </button>
      )}
    </div>
  );
}

export interface NotificationCenterProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  emptyText?: string;
  onMarkAllRead?: () => void;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

export function NotificationCenter({
  title = 'Notifications',
  emptyText = 'All caught up. No pending notifications.',
  onMarkAllRead,
  className,
  children,
  ref,
  ...rest
}: NotificationCenterProps) {
  const hasItems = Boolean(children && (!Array.isArray(children) || children.length > 0));

  return (
    <section
      ref={ref}
      aria-label={title}
      className={cx('ts-notification-center', className)}
      {...rest}
    >
      <header className="ts-notification-center-header">
        <span className="ts-notification-center-title">{title}</span>
        {onMarkAllRead && (
          <button type="button" className="ts-notification-link" onClick={onMarkAllRead}>
            Mark all read
          </button>
        )}
      </header>
      <div className="ts-notification-center-list">
        {hasItems ? children : <div className="ts-notification-empty">{emptyText}</div>}
      </div>
    </section>
  );
}
