'use client';

import { type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { isBrowser } from '@tessera-ui/utils';
import { VisuallyHidden } from './visually-hidden.tsx';

export interface LiveRegionProps extends HTMLAttributes<HTMLDivElement> {
  politeness?: 'polite' | 'assertive';
  atomic?: boolean;
  visuallyHidden?: boolean;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

export function LiveRegion({
  politeness = 'polite',
  atomic = true,
  visuallyHidden = true,
  children,
  ref,
  ...rest
}: LiveRegionProps) {
  const role = politeness === 'assertive' ? 'alert' : 'status';
  const node = (
    <div
      ref={ref}
      role={role}
      aria-live={politeness}
      aria-atomic={atomic}
      data-tessera-live-region=""
      {...rest}
    >
      {children}
    </div>
  );

  return visuallyHidden ? <VisuallyHidden>{node}</VisuallyHidden> : node;
}

let liveRegionElement: HTMLDivElement | null = null;

export function announceToScreenReader(
  message: string,
  politeness: 'polite' | 'assertive' = 'polite',
): void {
  if (!isBrowser || !message) return;

  if (!liveRegionElement || !liveRegionElement.isConnected) {
    liveRegionElement = document.createElement('div');
    liveRegionElement.setAttribute('data-tessera-announcer', '');
    Object.assign(liveRegionElement.style, {
      position: 'absolute',
      width: '1px',
      height: '1px',
      padding: '0',
      margin: '-1px',
      overflow: 'hidden',
      clip: 'rect(0, 0, 0, 0)',
      whiteSpace: 'nowrap',
      border: '0',
    });
    document.body.appendChild(liveRegionElement);
  }

  liveRegionElement.setAttribute('role', politeness === 'assertive' ? 'alert' : 'status');
  liveRegionElement.setAttribute('aria-live', politeness);
  liveRegionElement.setAttribute('aria-atomic', 'true');
  liveRegionElement.textContent = '';

  window.requestAnimationFrame(() => {
    if (liveRegionElement) {
      liveRegionElement.textContent = message;
    }
  });
}
