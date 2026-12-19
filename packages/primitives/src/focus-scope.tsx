'use client';

import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { getFocusableElements } from '@tessera-ui/utils';

export interface FocusScopeProps {
  trapped?: boolean;
  restoreFocus?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
  finalFocusRef?: RefObject<HTMLElement | null>;
  children: ReactNode;
}

export function FocusScope({
  trapped = true,
  restoreFocus = true,
  initialFocusRef,
  finalFocusRef,
  children,
}: FocusScopeProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const container = containerRef.current;
    if (!container) return;

    if (trapped) {
      const target = initialFocusRef?.current;
      if (target && container.contains(target)) {
        target.focus();
      } else if (!container.contains(document.activeElement)) {
        const first = getFocusableElements(container)[0];
        if (first) {
          first.focus();
        } else {
          container.focus();
        }
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!trapped || event.key !== 'Tab') return;
      const focusable = getFocusableElements(container);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      const active = document.activeElement;

      if (event.shiftKey && (active === first || !container.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const restoreTargetRef = finalFocusRef;
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (restoreFocus) {
        const restoreEl = restoreTargetRef?.current ?? previousFocus;
        if (restoreEl && typeof restoreEl.focus === 'function' && restoreEl.isConnected) {
          restoreEl.focus();
        }
      }
    };
  }, [trapped, restoreFocus, initialFocusRef, finalFocusRef]);

  return (
    <div ref={containerRef} tabIndex={-1} data-tessera-focus-scope="">
      {children}
    </div>
  );
}
