'use client';

import { useEffect, useState, type ReactElement } from 'react';
import { useReducedMotion } from '@tessera-ui/hooks';

export type PresenceState = 'open' | 'closing' | 'closed';

export interface PresenceProps {
  present: boolean;
  children: (state: {
    ref: (node: HTMLElement | null) => void;
    dataState: PresenceState;
    isMounted: boolean;
  }) => ReactElement | null;
}

function isNonZeroDuration(duration: string): boolean {
  return Boolean(duration && duration !== '0s' && duration !== '0ms');
}

function hasCssExit(node: HTMLElement | null): boolean {
  if (!node || typeof window === 'undefined') return false;
  const styles = window.getComputedStyle(node);
  const hasAnimation =
    Boolean(styles.animationName && styles.animationName !== 'none') &&
    isNonZeroDuration(styles.animationDuration);
  const hasTransition =
    Boolean(styles.transitionProperty && styles.transitionProperty !== 'none') &&
    isNonZeroDuration(styles.transitionDuration);
  return hasAnimation || hasTransition;
}

export function Presence({ present, children }: PresenceProps) {
  const reducedMotion = useReducedMotion();
  const [prevPresent, setPrevPresent] = useState(present);
  const [state, setState] = useState<PresenceState>(present ? 'open' : 'closed');
  const [node, setNode] = useState<HTMLElement | null>(null);

  if (present !== prevPresent) {
    setPrevPresent(present);
    if (present) {
      setState('open');
    } else if (reducedMotion || !hasCssExit(node)) {
      setState('closed');
    } else {
      setState('closing');
    }
  }

  useEffect(() => {
    if (present || state !== 'closing' || !node) return;

    let cancelled = false;
    let finished = false;
    const finish = () => {
      if (finished || cancelled) return;
      finished = true;
      setState('closed');
    };

    node.addEventListener('animationend', finish, { once: true });
    node.addEventListener('transitionend', finish, { once: true });
    const safetyTimer = window.setTimeout(finish, 600);

    return () => {
      cancelled = true;
      node.removeEventListener('animationend', finish);
      node.removeEventListener('transitionend', finish);
      window.clearTimeout(safetyTimer);
    };
  }, [present, state, node]);

  if (state === 'closed' && !present) {
    return null;
  }

  return children({
    ref: setNode,
    dataState: present ? 'open' : state,
    isMounted: true,
  });
}
