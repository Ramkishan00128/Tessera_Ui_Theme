import { describe, expect, it, vi } from 'vitest';
import {
  clamp,
  composeRefs,
  cx,
  findTypeaheadMatch,
  getFocusableElements,
  getOrientationArrowStep,
  invariant,
  isActivationKey,
  mergeProps,
  resolveResponsiveValue,
  tv,
  wrapIndex,
} from '../src/index.ts';

describe('@tessera-ui/utils', () => {
  it('merges class names cleanly with cx', () => {
    const showHidden = Boolean(0);
    expect(
      cx('ts-btn', ['px-3', showHidden && 'hidden'], { 'is-active': true, 'is-disabled': false }),
    ).toBe('ts-btn px-3 is-active');
  });

  it('resolves variants, compoundVariants, and defaults via tv', () => {
    const button = tv({
      base: 'ts-btn',
      variants: {
        tone: {
          primary: 'ts-btn--primary',
          ghost: 'ts-btn--ghost',
        },
        size: {
          sm: 'ts-btn--sm',
          md: 'ts-btn--md',
        },
      },
      compoundVariants: [{ tone: 'primary', size: 'sm', class: 'ts-btn--compact-primary' }],
      defaultVariants: {
        tone: 'primary',
        size: 'md',
      },
    });

    expect(button()).toBe('ts-btn ts-btn--primary ts-btn--md');
    expect(button({ size: 'sm', className: 'custom' })).toBe(
      'ts-btn ts-btn--primary ts-btn--sm ts-btn--compact-primary custom',
    );
  });

  it('composes callback and object refs and preserves React 19 cleanups', () => {
    const cleanup = vi.fn();
    const refObj = { current: null as HTMLDivElement | null };
    const cbRef = vi.fn(() => cleanup);

    const composed = composeRefs(refObj, cbRef);
    const el = document.createElement('div');
    const dispose = composed(el);

    expect(refObj.current).toBe(el);
    expect(cbRef).toHaveBeenCalledWith(el);
    if (typeof dispose === 'function') dispose();
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it('chains event handlers and merges styles/classes in mergeProps', () => {
    const first = vi.fn();
    const second = vi.fn();
    const merged = mergeProps(
      { className: 'a', style: { color: 'red', opacity: 0.5 }, onClick: first },
      { className: 'b', style: { opacity: 1 }, onClick: second },
    );

    expect(merged.className).toBe('a b');
    expect(merged.style).toEqual({ color: 'red', opacity: 1 });
    (merged.onClick as (e: string) => void)('evt');
    expect(first).toHaveBeenCalledWith('evt');
    expect(second).toHaveBeenCalledWith('evt');
  });

  it('clamps values and throws descriptive invariants', () => {
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(-2, 0, 10)).toBe(0);
    expect(() => invariant(false, 'Broken state')).toThrow('[Tessera UI] Broken state');
  });

  it('handles keyboard orientation navigation, RTL flipping, typeahead, and wrapping', () => {
    expect(isActivationKey('Enter')).toBe(true);
    expect(isActivationKey(' ')).toBe(true);
    expect(getOrientationArrowStep('ArrowRight', { orientation: 'horizontal', dir: 'ltr' })).toBe(
      1,
    );
    expect(getOrientationArrowStep('ArrowRight', { orientation: 'horizontal', dir: 'rtl' })).toBe(
      -1,
    );
    expect(getOrientationArrowStep('Home')).toBe('home');
    expect(wrapIndex(-1, 4, true)).toBe(3);
    expect(wrapIndex(-1, 4, false)).toBe(0);

    const items = ['Apple', 'Apricot', 'Banana', 'Blueberry'];
    expect(findTypeaheadMatch(items, 'b', (s) => s, -1)).toBe(2);
    expect(findTypeaheadMatch(items, 'bb', (s) => s, 2)).toBe(3);
    expect(findTypeaheadMatch(items, 'apr', (s) => s, -1)).toBe(1);
  });

  it('discovers focusable elements and resolves mobile-first responsive values', () => {
    const root = document.createElement('div');
    root.innerHTML =
      '<button>One</button><button disabled>Disabled</button><input type="hidden" /><a href="/x">Link</a>';
    expect(getFocusableElements(root).map((el) => el.textContent)).toEqual(['One', 'Link']);

    const responsive = { base: 1, md: 2, xl: 4 };
    expect(resolveResponsiveValue(responsive, 'sm')).toBe(1);
    expect(resolveResponsiveValue(responsive, 'lg')).toBe(2);
    expect(resolveResponsiveValue(responsive, '2xl')).toBe(4);
    expect(resolveResponsiveValue(3, 'base')).toBe(3);
  });
});
