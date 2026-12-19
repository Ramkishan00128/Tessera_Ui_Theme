import type { Ref, RefCallback } from 'react';

export type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassValue[]
  | Record<string, boolean | null | undefined>;

export function cx(...inputs: ClassValue[]): string {
  const classes: string[] = [];

  for (const input of inputs) {
    if (!input) continue;

    if (typeof input === 'string' || typeof input === 'number') {
      classes.push(String(input));
    } else if (Array.isArray(input)) {
      const nested = cx(...input);
      if (nested) classes.push(nested);
    } else if (typeof input === 'object') {
      for (const [key, active] of Object.entries(input)) {
        if (active) classes.push(key);
      }
    }
  }

  return classes.join(' ');
}

type VariantSchema = Record<string, Record<string, ClassValue>>;

type VariantSelection<V extends VariantSchema> = {
  [K in keyof V]?: keyof V[K];
};

export interface TvConfig<V extends VariantSchema> {
  base?: ClassValue;
  variants?: V;
  compoundVariants?: Array<
    Partial<{ [K in keyof V]: keyof V[K] | Array<keyof V[K]> }> & {
      class?: ClassValue;
      className?: ClassValue;
    }
  >;
  defaultVariants?: VariantSelection<V>;
}

export type VariantProps<T extends (props?: never) => string> = Omit<
  NonNullable<Parameters<T>[0]>,
  'className'
>;

export function tv<V extends VariantSchema>(config: TvConfig<V>) {
  return (props?: VariantSelection<V> & { className?: ClassValue }): string => {
    const resolved: Record<string, unknown> = {
      ...(config.defaultVariants ?? {}),
    };

    if (props) {
      for (const [key, val] of Object.entries(props)) {
        if (key !== 'className' && val !== undefined) {
          resolved[key] = val;
        }
      }
    }

    const variantClasses: ClassValue[] = [];

    if (config.variants) {
      for (const [variantName, variantMap] of Object.entries(config.variants)) {
        const selected = resolved[variantName];
        if (selected !== undefined && selected !== null) {
          const match = variantMap[String(selected)];
          if (match) variantClasses.push(match);
        }
      }
    }

    if (config.compoundVariants) {
      for (const compound of config.compoundVariants) {
        let matchesAll = true;
        for (const [key, expected] of Object.entries(compound)) {
          if (key === 'class' || key === 'className') continue;
          const actual = resolved[key];
          if (Array.isArray(expected)) {
            if (!(expected as unknown[]).includes(actual)) {
              matchesAll = false;
              break;
            }
          } else if (actual !== expected) {
            matchesAll = false;
            break;
          }
        }
        if (matchesAll) {
          variantClasses.push(compound.class, compound.className);
        }
      }
    }

    return cx(config.base, ...variantClasses, props?.className);
  };
}

export type PossibleRef<T> = Ref<T> | undefined;

export function assignRef<T>(ref: PossibleRef<T>, value: T): (() => void) | void {
  if (typeof ref === 'function') {
    return ref(value);
  }
  if (ref != null && typeof ref === 'object') {
    (ref as { current: T }).current = value;
  }
}

export function composeRefs<T>(...refs: Array<PossibleRef<T>>): RefCallback<T> {
  return (node: T | null) => {
    const cleanups: Array<() => void> = [];
    for (const ref of refs) {
      if (!ref) continue;
      const cleanup = assignRef(ref, node as T);
      if (typeof cleanup === 'function') {
        cleanups.push(cleanup);
      }
    }
    if (cleanups.length > 0) {
      return () => {
        for (const cleanup of cleanups) {
          cleanup();
        }
      };
    }
  };
}

type AnyProps = Record<string, unknown>;

export function mergeProps<T extends AnyProps[]>(...propsList: T): AnyProps {
  const result: AnyProps = {};

  for (const props of propsList) {
    if (!props) continue;

    for (const key of Object.keys(props)) {
      const prev = result[key];
      const next = props[key];

      if (key === 'className') {
        result[key] = cx(prev as ClassValue, next as ClassValue);
      } else if (key === 'style' && isPlainObject(prev) && isPlainObject(next)) {
        result[key] = { ...prev, ...next };
      } else if (
        key.startsWith('on') &&
        key.length > 2 &&
        typeof prev === 'function' &&
        typeof next === 'function'
      ) {
        result[key] = (...args: unknown[]) => {
          (prev as (...a: unknown[]) => void)(...args);
          (next as (...a: unknown[]) => void)(...args);
        };
      } else if (next !== undefined) {
        result[key] = next;
      }
    }
  }

  return result;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function clamp(value: number, min: number, max: number): number {
  if (min > max) {
    throw new RangeError(`clamp: min (${min}) cannot exceed max (${max})`);
  }
  return Math.min(Math.max(value, min), max);
}

export function invariant(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(`[Tessera UI] ${message}`);
  }
}

export const isBrowser: boolean = typeof window !== 'undefined' && typeof document !== 'undefined';

export function noop(): void {}

export const KEYS = {
  Enter: 'Enter',
  Space: ' ',
  Escape: 'Escape',
  ArrowUp: 'ArrowUp',
  ArrowDown: 'ArrowDown',
  ArrowLeft: 'ArrowLeft',
  ArrowRight: 'ArrowRight',
  Home: 'Home',
  End: 'End',
  Tab: 'Tab',
  Backspace: 'Backspace',
} as const;

export function isActivationKey(key: string): boolean {
  return key === KEYS.Enter || key === KEYS.Space;
}

export type NavigationOrientation = 'horizontal' | 'vertical' | 'both';

export function getOrientationArrowStep(
  key: string,
  options: { orientation?: NavigationOrientation; dir?: 'ltr' | 'rtl' } = {},
): -1 | 1 | 'home' | 'end' | null {
  const { orientation = 'horizontal', dir = 'ltr' } = options;
  if (key === KEYS.Home) return 'home';
  if (key === KEYS.End) return 'end';

  const horizontalActive = orientation === 'horizontal' || orientation === 'both';
  const verticalActive = orientation === 'vertical' || orientation === 'both';

  if (horizontalActive && key === KEYS.ArrowRight) {
    return dir === 'rtl' ? -1 : 1;
  }
  if (horizontalActive && key === KEYS.ArrowLeft) {
    return dir === 'rtl' ? 1 : -1;
  }
  if (verticalActive && key === KEYS.ArrowDown) {
    return 1;
  }
  if (verticalActive && key === KEYS.ArrowUp) {
    return -1;
  }
  return null;
}

export function wrapIndex(index: number, length: number, loop = true): number {
  if (length <= 0) return -1;
  if (loop) {
    return ((index % length) + length) % length;
  }
  return clamp(index, 0, length - 1);
}

export function findTypeaheadMatch<T>(
  items: readonly T[],
  query: string,
  getText: (item: T) => string,
  currentIndex = -1,
): number {
  const normalized = query.trim().toLowerCase();
  if (!normalized || items.length === 0) return -1;

  const isRepeatedSingleChar =
    normalized.length > 1 && normalized.split('').every((ch) => ch === normalized[0]);
  const effectiveQuery = isRepeatedSingleChar ? normalized[0]! : normalized;
  const start = currentIndex >= 0 ? (currentIndex + 1) % items.length : 0;

  for (let offset = 0; offset < items.length; offset++) {
    const idx = (start + offset) % items.length;
    const text = getText(items[idx]!).trim().toLowerCase();
    if (text.startsWith(effectiveQuery)) {
      return idx;
    }
  }
  return -1;
}

export const FOCUSABLE_ELEMENT_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(',');

export function isElementFocusable(el: HTMLElement): boolean {
  if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') {
    return false;
  }
  if (el.getAttribute('aria-hidden') === 'true' || el.hasAttribute('inert')) {
    return false;
  }
  return true;
}

export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_ELEMENT_SELECTOR)).filter(
    isElementFocusable,
  );
}

export const BREAKPOINT_ORDER = ['base', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;
export type BreakpointKey = (typeof BREAKPOINT_ORDER)[number];

export const BREAKPOINT_QUERIES: Record<Exclude<BreakpointKey, 'base'>, string> = {
  xs: '(min-width: 480px)',
  sm: '(min-width: 640px)',
  md: '(min-width: 768px)',
  lg: '(min-width: 1024px)',
  xl: '(min-width: 1280px)',
  '2xl': '(min-width: 1440px)',
};

export type ResponsiveValue<T> = T | Partial<Record<BreakpointKey, T>>;

export function resolveResponsiveValue<T>(
  value: ResponsiveValue<T>,
  breakpoint: BreakpointKey,
): T | undefined {
  if (!isPlainObject(value)) {
    return value;
  }
  const map = value as Partial<Record<BreakpointKey, T>>;
  const maxIndex = BREAKPOINT_ORDER.indexOf(breakpoint);
  for (let i = maxIndex; i >= 0; i--) {
    const key = BREAKPOINT_ORDER[i]!;
    if (key in map && map[key] !== undefined) {
      return map[key];
    }
  }
  return undefined;
}
