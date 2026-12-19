'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  CloseIcon,
  InfoIcon,
} from '@tessera-ui/icons';
import { toMotionCssVars, useMotionConfig } from '@tessera-ui/motion';
import { cx, isBrowser } from '@tessera-ui/utils';

export type ToastTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
export type ToastPosition = 'top-right' | 'bottom-right' | 'top-center' | 'bottom-center';

export interface ToastOptions {
  id?: string;
  title: string;
  description?: string;
  tone?: ToastTone;
  durationMs?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface ToastItem extends Required<
  Pick<ToastOptions, 'id' | 'title' | 'tone' | 'durationMs'>
> {
  description?: string;
  action?: ToastOptions['action'];
}

interface ToastContextValue {
  toasts: ToastItem[];
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TONE_ICONS: Record<ToastTone, ReactNode> = {
  neutral: <InfoIcon size={16} />,
  info: <InfoIcon size={16} />,
  success: <CheckCircleIcon size={16} />,
  warning: <AlertTriangleIcon size={16} />,
  danger: <AlertCircleIcon size={16} />,
};

export interface ToastProviderProps {
  position?: ToastPosition;
  maxVisible?: number;
  children: ReactNode;
}

export function ToastProvider({
  position = 'bottom-right',
  maxVisible = 4,
  children,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());
  const counterRef = useRef(0);

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined && isBrowser) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    if (isBrowser) {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
    }
    timersRef.current.clear();
    setToasts([]);
  }, []);

  const scheduleAutoDismiss = useCallback(
    (id: string, durationMs: number) => {
      if (!isBrowser || durationMs <= 0) return;
      const existing = timersRef.current.get(id);
      if (existing !== undefined) window.clearTimeout(existing);
      const timer = window.setTimeout(() => {
        dismiss(id);
      }, durationMs);
      timersRef.current.set(id, timer);
    },
    [dismiss],
  );

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = options.id ?? `ts-toast-${++counterRef.current}`;
      const durationMs = options.durationMs ?? 4500;
      const item: ToastItem = {
        id,
        title: options.title,
        description: options.description,
        tone: options.tone ?? 'neutral',
        durationMs,
        action: options.action,
      };
      setToasts((prev) => [...prev.filter((t) => t.id !== id), item].slice(-maxVisible));
      scheduleAutoDismiss(id, durationMs);
      return id;
    },
    [maxVisible, scheduleAutoDismiss],
  );

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      if (isBrowser) {
        map.forEach((timer) => window.clearTimeout(timer));
      }
      map.clear();
    };
  }, []);

  const ctx = useMemo(
    () => ({ toasts, toast, dismiss, dismissAll }),
    [toasts, toast, dismiss, dismissAll],
  );

  return (
    <ToastContext.Provider value={ctx}>
      {children}
      <Toaster
        toasts={toasts}
        position={position}
        onDismiss={dismiss}
        onPause={(id) => {
          const timer = timersRef.current.get(id);
          if (timer !== undefined && isBrowser) {
            window.clearTimeout(timer);
            timersRef.current.delete(id);
          }
        }}
        onResume={(item) => scheduleAutoDismiss(item.id, item.durationMs)}
      />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}

export interface ToasterProps {
  toasts: ToastItem[];
  position?: ToastPosition;
  onDismiss: (id: string) => void;
  onPause?: (id: string) => void;
  onResume?: (item: ToastItem) => void;
}

export function Toaster({
  toasts,
  position = 'bottom-right',
  onDismiss,
  onPause,
  onResume,
}: ToasterProps) {
  const motionCtx = useMotionConfig();
  const resolved = motionCtx.resolvePreset('toastSlide');
  const isStatic = resolved.disabled || resolved.reducedMotion;

  return (
    <div
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      className={cx('ts-toaster', `ts-toaster--${position}`)}
    >
      {toasts.map((item) => (
        <div
          key={item.id}
          role="status"
          data-motion-preset={isStatic ? undefined : 'toastSlide'}
          data-motion-reduced={isStatic ? 'true' : undefined}
          className={cx('ts-toast', `ts-toast--${item.tone}`)}
          style={isStatic ? undefined : toMotionCssVars(resolved)}
          onMouseEnter={() => onPause?.(item.id)}
          onMouseLeave={() => onResume?.(item)}
          onFocus={() => onPause?.(item.id)}
          onBlur={() => onResume?.(item)}
        >
          <span className="ts-toast-icon" aria-hidden="true">
            {TONE_ICONS[item.tone]}
          </span>
          <div className="ts-toast-body">
            <div className="ts-toast-title">{item.title}</div>
            {item.description && <div className="ts-toast-desc">{item.description}</div>}
          </div>
          {item.action && (
            <button
              type="button"
              className="ts-toast-action"
              onClick={() => {
                item.action?.onClick();
                onDismiss(item.id);
              }}
            >
              {item.action.label}
            </button>
          )}
          <button
            type="button"
            aria-label={`Close ${item.title}`}
            className="ts-toast-dismiss"
            onClick={() => onDismiss(item.id)}
          >
            <CloseIcon size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
