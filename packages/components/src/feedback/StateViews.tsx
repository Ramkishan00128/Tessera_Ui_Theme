'use client';

import { useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { AlertCircleIcon, RefreshIcon, SparkIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import { Button } from '../actions/Button.tsx';
import { SkeletonCard, SkeletonText } from '../display/Skeleton.tsx';
import { Progress } from './Progress.tsx';
import { Spinner } from './Spinner.tsx';

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  secondaryAction?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  surface?: 'plain' | 'bordered' | 'muted';
  ref?: Ref<HTMLDivElement>;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  secondaryAction,
  size = 'md',
  surface = 'bordered',
  className,
  ...rest
}: EmptyStateProps) {
  return (
    <div
      className={cx(
        'ts-state-view ts-empty-state',
        `ts-state-view--${size}`,
        `ts-state-view--${surface}`,
        className,
      )}
      {...rest}
    >
      <div className="ts-state-view-icon" aria-hidden="true">
        {icon ?? <SparkIcon size={22} />}
      </div>
      <div className="ts-state-view-copy">
        <h3 className="ts-state-view-title">{title}</h3>
        {description && <p className="ts-state-view-desc">{description}</p>}
      </div>
      {(action || secondaryAction) && (
        <div className="ts-state-view-actions">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}

export interface LoadingStateProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  mode?: 'spinner' | 'skeleton';
  progress?: number;
  size?: 'sm' | 'md' | 'lg';
  surface?: 'plain' | 'bordered' | 'muted';
  ref?: Ref<HTMLDivElement>;
}

export function LoadingState({
  title = 'Loading content',
  description,
  mode = 'spinner',
  progress,
  size = 'md',
  surface = 'bordered',
  className,
  ...rest
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className={cx(
        'ts-state-view ts-loading-state',
        `ts-state-view--${size}`,
        `ts-state-view--${surface}`,
        className,
      )}
      {...rest}
    >
      {mode === 'skeleton' ? (
        <div className="ts-loading-skeleton-stack">
          <SkeletonCard lines={2} />
          <SkeletonText lines={2} />
        </div>
      ) : (
        <>
          <Spinner size={size === 'sm' ? 'md' : 'lg'} label={title} />
          <div className="ts-state-view-copy">
            <h3 className="ts-state-view-title">{title}</h3>
            {description && <p className="ts-state-view-desc">{description}</p>}
          </div>
          {typeof progress === 'number' && (
            <div className="ts-loading-progress-wrap">
              <Progress value={progress} showValue size="sm" />
            </div>
          )}
        </>
      )}
    </div>
  );
}

export interface ErrorStateProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  code?: string;
  details?: string;
  onRetry?: () => void;
  retrying?: boolean;
  retryLabel?: string;
  secondaryAction?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  surface?: 'plain' | 'bordered' | 'muted';
  ref?: Ref<HTMLDivElement>;
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'An unexpected error interrupted this request. You can try again below.',
  code,
  details,
  onRetry,
  retrying = false,
  retryLabel = 'Try again',
  secondaryAction,
  size = 'md',
  surface = 'bordered',
  className,
  ...rest
}: ErrorStateProps) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div
      role="alert"
      className={cx(
        'ts-state-view ts-error-state',
        `ts-state-view--${size}`,
        `ts-state-view--${surface}`,
        className,
      )}
      {...rest}
    >
      <div className="ts-state-view-icon ts-state-view-icon--danger" aria-hidden="true">
        <AlertCircleIcon size={22} />
      </div>
      <div className="ts-state-view-copy">
        <h3 className="ts-state-view-title">
          {title}
          {code ? <span className="ts-error-code"> ({code})</span> : null}
        </h3>
        {description && <p className="ts-state-view-desc">{description}</p>}
      </div>
      {details && (
        <div className="ts-error-details-wrap">
          <button
            type="button"
            aria-expanded={showDetails}
            className="ts-notification-link"
            onClick={() => setShowDetails((s) => !s)}
          >
            {showDetails ? 'Hide technical details' : 'Show technical details'}
          </button>
          {showDetails && <pre className="ts-error-details">{details}</pre>}
        </div>
      )}
      {(onRetry || secondaryAction) && (
        <div className="ts-state-view-actions">
          {onRetry && (
            <Button
              size="sm"
              variant="outline"
              loading={retrying}
              leadingIcon={<RefreshIcon size={14} />}
              onClick={onRetry}
            >
              {retryLabel}
            </Button>
          )}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
