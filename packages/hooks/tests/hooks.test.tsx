import { createRef } from 'react';
import { act, fireEvent, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  useBreakpoint,
  useControllableState,
  useId,
  useOutsideClick,
  usePrevious,
  useReducedMotion,
  useResponsiveValue,
  useScrollLock,
  useTypeahead,
} from '../src/index.ts';

describe('@tessera-ui/hooks', () => {
  it('supports uncontrolled and controlled modes in useControllableState', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultProp: false, onChange }));

    expect(result.current[0]).toBe(false);
    act(() => result.current[1](true));
    expect(result.current[0]).toBe(true);
    expect(onChange).toHaveBeenCalledWith(true);

    const controlledChange = vi.fn();
    const controlled = renderHook(
      ({ open }: { open: boolean }) =>
        useControllableState({ prop: open, defaultProp: false, onChange: controlledChange }),
      { initialProps: { open: false } },
    );
    act(() => controlled.result.current[1](true));
    expect(controlled.result.current[0]).toBe(false);
    expect(controlledChange).toHaveBeenCalledWith(true);
  });

  it('tracks previous values and deterministic ids', () => {
    const { result, rerender } = renderHook(({ count }: { count: number }) => usePrevious(count), {
      initialProps: { count: 1 },
    });
    expect(result.current).toBeUndefined();
    rerender({ count: 2 });
    expect(result.current).toBe(1);

    const idHook = renderHook(() => useId('custom-id'));
    expect(idHook.result.current).toBe('custom-id');
  });

  it('evaluates useReducedMotion, useBreakpoint, and useResponsiveValue safely', () => {
    const reduced = renderHook(() => useReducedMotion());
    expect(typeof reduced.result.current).toBe('boolean');

    const matchMediaSpy = vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }));

    try {
      const bpBase = renderHook(() => useBreakpoint());
      expect(bpBase.result.current).toBe('base');

      const respBase = renderHook(() => useResponsiveValue({ base: 'stack', md: 'grid' }));
      expect(respBase.result.current).toBe('stack');

      matchMediaSpy.mockImplementation((query: string) => ({
        matches: query.includes('480px') || query.includes('640px') || query.includes('768px'),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }));

      const bpMd = renderHook(() => useBreakpoint());
      expect(bpMd.result.current).toBe('md');

      const respMd = renderHook(() => useResponsiveValue({ base: 'stack', md: 'grid' }));
      expect(respMd.result.current).toBe('grid');
    } finally {
      matchMediaSpy.mockRestore();
    }
  });

  it('manages reference-counted useScrollLock for nested modals', () => {
    document.body.style.overflow = '';
    const first = renderHook(({ locked }: { locked: boolean }) => useScrollLock(locked), {
      initialProps: { locked: true },
    });
    expect(document.body.style.overflow).toBe('hidden');

    const second = renderHook(({ locked }: { locked: boolean }) => useScrollLock(locked), {
      initialProps: { locked: true },
    });
    expect(document.body.style.overflow).toBe('hidden');

    second.unmount();
    expect(document.body.style.overflow).toBe('hidden');

    first.unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('fires useOutsideClick only for outside events and buffers typeahead', () => {
    const container = document.createElement('div');
    const inside = document.createElement('button');
    const outside = document.createElement('button');
    container.appendChild(inside);
    document.body.append(container, outside);

    const ref = createRef<HTMLDivElement>();
    (ref as { current: HTMLDivElement | null }).current = container;
    const onOutside = vi.fn();

    renderHook(() => useOutsideClick(ref, onOutside, true));

    fireEvent.pointerDown(inside);
    expect(onOutside).not.toHaveBeenCalled();

    fireEvent.pointerDown(outside);
    expect(onOutside).toHaveBeenCalledTimes(1);

    const typeahead = renderHook(() => useTypeahead(250));
    expect(typeahead.result.current.pushCharacter('p')).toBe('p');
    expect(typeahead.result.current.pushCharacter('r')).toBe('pr');
    act(() => typeahead.result.current.reset());
    expect(typeahead.result.current.pushCharacter('a')).toBe('a');

    container.remove();
    outside.remove();
  });
});
