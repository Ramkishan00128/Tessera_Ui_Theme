'use client';

import {
  useCallback,
  useEffect,
  useId as useReactId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefCallback,
  type RefObject,
} from 'react';
import {
  BREAKPOINT_QUERIES,
  composeRefs,
  isBrowser,
  resolveResponsiveValue,
  type BreakpointKey,
  type PossibleRef,
  type ResponsiveValue,
} from '@tessera-ui/utils';

export const useIsomorphicLayoutEffect = isBrowser ? useLayoutEffect : useEffect;

export function useId(deterministicId?: string): string {
  const reactId = useReactId();
  return deterministicId ?? `ts-${reactId}`;
}

export interface UseControllableStateOptions<T> {
  prop?: T;
  defaultProp: T;
  onChange?: (value: T) => void;
}

export function useControllableState<T>({
  prop,
  defaultProp,
  onChange,
}: UseControllableStateOptions<T>): [T, (next: T | ((prev: T) => T)) => void] {
  const [uncontrolled, setUncontrolled] = useState<T>(defaultProp);
  const isControlled = prop !== undefined;
  const value = isControlled ? prop : uncontrolled;

  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);

  useIsomorphicLayoutEffect(() => {
    valueRef.current = value;
    onChangeRef.current = onChange;
  }, [value, onChange]);

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const nextValue =
        typeof next === 'function' ? (next as (prev: T) => T)(valueRef.current) : next;

      if (!Object.is(nextValue, valueRef.current)) {
        if (!isControlled) {
          setUncontrolled(nextValue);
        }
        onChangeRef.current?.(nextValue);
      }
    },
    [isControlled],
  );

  return [value, setValue];
}

export function useMediaQuery(query: string, fallback = false): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (!isBrowser || typeof window.matchMedia !== 'function') {
        return () => {};
      }
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onStoreChange);
      return () => mql.removeEventListener('change', onStoreChange);
    },
    [query],
  );

  const getSnapshot = useCallback(() => {
    if (!isBrowser || typeof window.matchMedia !== 'function') return fallback;
    return window.matchMedia(query).matches;
  }, [query, fallback]);

  const getServerSnapshot = useCallback(() => fallback, [fallback]);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)', false);
}

export function useBreakpoint(): BreakpointKey {
  const isXs = useMediaQuery(BREAKPOINT_QUERIES.xs, false);
  const isSm = useMediaQuery(BREAKPOINT_QUERIES.sm, false);
  const isMd = useMediaQuery(BREAKPOINT_QUERIES.md, false);
  const isLg = useMediaQuery(BREAKPOINT_QUERIES.lg, false);
  const isXl = useMediaQuery(BREAKPOINT_QUERIES.xl, false);
  const is2xl = useMediaQuery(BREAKPOINT_QUERIES['2xl'], false);

  if (is2xl) return '2xl';
  if (isXl) return 'xl';
  if (isLg) return 'lg';
  if (isMd) return 'md';
  if (isSm) return 'sm';
  if (isXs) return 'xs';
  return 'base';
}

export function useResponsiveValue<T>(value: ResponsiveValue<T>): T | undefined {
  const bp = useBreakpoint();
  return resolveResponsiveValue(value, bp);
}

export function usePrevious<T>(value: T): T | undefined {
  const [state, setState] = useState<{ current: T; previous: T | undefined }>({
    current: value,
    previous: undefined,
  });

  if (!Object.is(state.current, value)) {
    setState({ current: value, previous: state.current });
  }

  return state.previous;
}

export function useEventListener<K extends keyof WindowEventMap>(
  target: RefObject<EventTarget | null> | EventTarget | null | undefined,
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
  options?: AddEventListenerOptions,
): void {
  const handlerRef = useRef(handler);

  useIsomorphicLayoutEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    const resolved =
      target && 'current' in target ? target.current : (target ?? (isBrowser ? window : null));
    if (!resolved) return;

    const listener = (evt: Event) => handlerRef.current(evt as WindowEventMap[K]);
    resolved.addEventListener(eventName, listener, options);
    return () => resolved.removeEventListener(eventName, listener, options);
  }, [target, eventName, options]);
}

export function useComposedRefs<T>(...refs: Array<PossibleRef<T>>): RefCallback<T> {
  const refsRef = useRef(refs);

  useIsomorphicLayoutEffect(() => {
    refsRef.current = refs;
  });

  return useCallback((node: T | null) => composeRefs(...refsRef.current)(node), []);
}

export function useOutsideClick(
  ref: RefObject<HTMLElement | null>,
  handler: (event: PointerEvent) => void,
  enabled = true,
): void {
  const handlerRef = useRef(handler);

  useIsomorphicLayoutEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    if (!enabled || !isBrowser) return;

    const listener = (event: PointerEvent) => {
      const root = ref.current;
      if (!root || !(event.target instanceof Node)) return;
      if (!root.contains(event.target)) {
        handlerRef.current(event);
      }
    };

    document.addEventListener('pointerdown', listener, true);
    return () => document.removeEventListener('pointerdown', listener, true);
  }, [ref, enabled]);
}

let activeScrollLocks = 0;
let savedBodyOverflow = '';
let savedBodyPaddingRight = '';

export function useScrollLock(locked: boolean): void {
  useIsomorphicLayoutEffect(() => {
    if (!locked || !isBrowser) return;

    if (activeScrollLocks === 0) {
      savedBodyOverflow = document.body.style.overflow;
      savedBodyPaddingRight = document.body.style.paddingRight;
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      if (scrollbarWidth > 0) {
        const computedPadding = Number.parseFloat(
          window.getComputedStyle(document.body).paddingRight || '0',
        );
        document.body.style.paddingRight = `${computedPadding + scrollbarWidth}px`;
      }
    }

    activeScrollLocks += 1;
    return () => {
      activeScrollLocks = Math.max(0, activeScrollLocks - 1);
      if (activeScrollLocks === 0) {
        document.body.style.overflow = savedBodyOverflow;
        document.body.style.paddingRight = savedBodyPaddingRight;
      }
    };
  }, [locked]);
}

export function useFocusReturn(
  active: boolean,
  restoreTarget?: RefObject<HTMLElement | null>,
): void {
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!active || !isBrowser) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const targetRef = restoreTarget;

    return () => {
      const target = targetRef?.current ?? previousFocusRef.current;
      if (target && typeof target.focus === 'function' && target.isConnected) {
        target.focus();
      }
    };
  }, [active, restoreTarget]);
}

export function useTypeahead(resetMs = 500) {
  const bufferRef = useRef('');
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (timerRef.current !== undefined && isBrowser) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const pushCharacter = useCallback(
    (char: string): string => {
      if (timerRef.current !== undefined && isBrowser) {
        window.clearTimeout(timerRef.current);
      }
      bufferRef.current += char;
      if (isBrowser) {
        timerRef.current = window.setTimeout(() => {
          bufferRef.current = '';
        }, resetMs);
      }
      return bufferRef.current;
    },
    [resetMs],
  );

  const reset = useCallback(() => {
    bufferRef.current = '';
    if (timerRef.current !== undefined && isBrowser) {
      window.clearTimeout(timerRef.current);
    }
  }, []);

  return { pushCharacter, reset };
}
