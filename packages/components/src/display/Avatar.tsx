'use client';

import {
  Children,
  createContext,
  useCallback,
  useContext,
  useState,
  type HTMLAttributes,
  type ImgHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { cx } from '@tessera-ui/utils';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarShape = 'circle' | 'rounded' | 'square';
export type AvatarStatus = 'online' | 'offline' | 'busy' | 'away';

type ImageLoadState = 'idle' | 'loading' | 'loaded' | 'error';

interface AvatarContextValue {
  status: ImageLoadState;
  setStatus: (next: ImageLoadState) => void;
}

const AvatarContext = createContext<AvatarContextValue | null>(null);

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  size?: AvatarSize;
  shape?: AvatarShape;
  src?: string;
  alt?: string;
  name?: string;
  fallback?: ReactNode;
  status?: AvatarStatus;
  bordered?: boolean;
  ref?: Ref<HTMLSpanElement>;
  children?: ReactNode;
}

function getInitials(name?: string): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
}

export function Avatar({
  size = 'md',
  shape = 'circle',
  src,
  alt,
  name,
  fallback,
  status,
  bordered = false,
  className,
  children,
  ref,
  ...rest
}: AvatarProps) {
  const [imgState, setImgState] = useState<{ src?: string; status: ImageLoadState }>({
    src,
    status: src ? 'loading' : 'idle',
  });

  const currentStatus: ImageLoadState =
    imgState.src === src ? imgState.status : src ? 'loading' : 'idle';

  const setStatus = useCallback(
    (next: ImageLoadState) => {
      setImgState({ src, status: next });
    },
    [src],
  );

  const resolvedFallback = fallback ?? getInitials(name ?? alt);

  return (
    <AvatarContext.Provider value={{ status: currentStatus, setStatus }}>
      <span
        ref={ref}
        className={cx(
          'ts-avatar',
          `ts-avatar--${size}`,
          `ts-avatar--${shape}`,
          bordered && 'ts-avatar--bordered',
          className,
        )}
        {...rest}
      >
        {children ? (
          children
        ) : (
          <>
            {src && currentStatus !== 'error' && (
              <AvatarImage src={src} alt={alt ?? name ?? 'User avatar'} />
            )}
            {(!src || currentStatus !== 'loaded') && (
              <AvatarFallback>{resolvedFallback}</AvatarFallback>
            )}
          </>
        )}
        {status && (
          <span
            role="img"
            className={cx('ts-avatar-status', `ts-avatar-status--${status}`)}
            aria-label={`Status: ${status}`}
          />
        )}
      </span>
    </AvatarContext.Provider>
  );
}

export interface AvatarImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  ref?: Ref<HTMLImageElement>;
}

export function AvatarImage({
  src,
  alt = '',
  className,
  onLoad,
  onError,
  ref,
  ...rest
}: AvatarImageProps) {
  const ctx = useContext(AvatarContext);
  const setStatus = ctx?.setStatus;

  if (!src || ctx?.status === 'error') {
    return null;
  }

  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={cx('ts-avatar-image', className)}
      onLoad={(e) => {
        setStatus?.('loaded');
        onLoad?.(e);
      }}
      onError={(e) => {
        setStatus?.('error');
        onError?.(e);
      }}
      {...rest}
    />
  );
}

export interface AvatarFallbackProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement>;
  children?: ReactNode;
}

export function AvatarFallback({ className, children, ref, ...rest }: AvatarFallbackProps) {
  const ctx = useContext(AvatarContext);
  if (ctx && ctx.status === 'loaded') {
    return null;
  }

  return (
    <span ref={ref} className={cx('ts-avatar-fallback', className)} {...rest}>
      {children}
    </span>
  );
}

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  max?: number;
  size?: AvatarSize;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function AvatarGroup({
  max,
  size = 'md',
  className,
  children,
  ref,
  ...rest
}: AvatarGroupProps) {
  const items = Children.toArray(children);
  const visible = typeof max === 'number' && max > 0 ? items.slice(0, max) : items;
  const overflow = typeof max === 'number' && items.length > max ? items.length - max : 0;

  return (
    <div ref={ref} className={cx('ts-avatar-group', className)} role="group" {...rest}>
      {visible}
      {overflow > 0 && (
        <span
          className={cx(
            'ts-avatar ts-avatar--circle ts-avatar--bordered ts-avatar-overflow',
            `ts-avatar--${size}`,
          )}
          aria-label={`${overflow} more members`}
        >
          <span className="ts-avatar-fallback">+{overflow}</span>
        </span>
      )}
    </div>
  );
}
