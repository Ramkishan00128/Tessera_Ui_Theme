import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AnimatedBorder,
  AnimatedGradient,
  CursorFollower,
  MOTION_PRESETS,
  MotionSlot,
  Parallax,
  ParticleBurst,
  SIGNATURE_PRESETS,
  ScrollProgress,
  ScrollReveal,
  SectionTransition,
  StaggerGroup,
  StaggerItem,
  SvgPathDraw,
  TesseraMotionProvider,
  TextReveal,
  resolveMotionPreset,
  toFramerTransition,
  toMotionCssVars,
  useSafeAnimationFrame,
  type SignatureMotionPreset,
} from '../src/index.tsx';
import { framerAdapter } from '../src/framer.tsx';
import { MorphingShape, loadGsap } from '../src/gsap.tsx';

function RafHarness({ onMount }: { onMount: (schedule: (fn: () => void) => void) => void }) {
  const { schedule } = useSafeAnimationFrame();
  onMount(schedule);
  return <div data-testid="raf-harness" />;
}

describe('@tessera-ui/motion', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('provides all 6 signature presets with configurable overrides and transitions', () => {
    const expected: SignatureMotionPreset[] = [
      'instant',
      'subtle',
      'smooth',
      'expressive',
      'spring',
      'cinematic',
    ];
    expect(Object.keys(SIGNATURE_PRESETS)).toEqual(expected);
    expect(MOTION_PRESETS.tactilePress.physics).toBe('spring');

    const custom = resolveMotionPreset('expressive', {
      duration: 420,
      delay: 60,
      easing: 'expoOut',
      stiffness: 510,
      damping: 20,
      trigger: 'hover',
    });

    expect(custom.effectiveDurationMs).toBe(420);
    expect(custom.effectiveDelayMs).toBe(60);
    expect(custom.stiffness).toBe(510);
    expect(custom.damping).toBe(20);
    expect(custom.trigger).toBe('hover');

    const framerTx = toFramerTransition(custom);
    expect(framerTx).toMatchObject({ type: 'spring', stiffness: 510, damping: 20 });

    const cssVars = toMotionCssVars(custom);
    expect(cssVars['--ts-motion-duration-active']).toBe('420ms');
    expect(cssVars['--ts-motion-delay-active']).toBe('60ms');
  });

  it('renders MotionSlot in CSS-only tier without external animation JS', () => {
    render(
      <MotionSlot preset="dialogContent" state="open" data-testid="slot">
        Content
      </MotionSlot>,
    );

    const el = screen.getByTestId('slot');
    expect(el).toHaveAttribute('data-motion-preset', 'dialogContent');
    expect(el).toHaveAttribute('data-state', 'open');
  });

  it('suppresses motion attributes when reducedMotion="always" or global enabled={false}', () => {
    const { rerender } = render(
      <TesseraMotionProvider reducedMotion="always">
        <MotionSlot preset="tactilePress" data-testid="reduced-slot">
          Press
        </MotionSlot>
      </TesseraMotionProvider>,
    );

    const reducedEl = screen.getByTestId('reduced-slot');
    expect(reducedEl).not.toHaveAttribute('data-motion-preset');
    expect(reducedEl).toHaveAttribute('data-motion-reduced', 'true');

    rerender(
      <TesseraMotionProvider enabled={false}>
        <MotionSlot preset="smooth" data-testid="reduced-slot">
          Disabled
        </MotionSlot>
      </TesseraMotionProvider>,
    );

    expect(reducedEl).not.toHaveAttribute('data-motion-preset');
    expect(reducedEl).toHaveAttribute('data-motion-disabled', 'true');
  });

  it('responds dynamically to OS prefers-reduced-motion changes when policy is user', () => {
    let listener: ((event: MediaQueryListEvent) => void) | null = null;
    let matchesReduced = false;
    const originalMatchMedia = window.matchMedia;

    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      get matches() {
        return matchesReduced;
      },
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: (_: string, cb: (event: MediaQueryListEvent) => void) => {
        listener = cb;
      },
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    render(
      <TesseraMotionProvider reducedMotion="user">
        <MotionSlot preset="spring" data-testid="os-slot">
          Motion
        </MotionSlot>
      </TesseraMotionProvider>,
    );

    expect(screen.getByTestId('os-slot')).toHaveAttribute('data-motion-preset', 'spring');

    act(() => {
      matchesReduced = true;
      listener?.({ matches: true } as MediaQueryListEvent);
    });

    expect(screen.getByTestId('os-slot')).toHaveAttribute('data-motion-reduced', 'true');
    expect(screen.getByTestId('os-slot')).not.toHaveAttribute('data-motion-preset');

    window.matchMedia = originalMatchMedia;
  });

  it('supports framerAdapter via LazyMotion and bypasses it when motion is disabled', () => {
    const { rerender } = render(
      <TesseraMotionProvider adapter={framerAdapter}>
        <MotionSlot preset="dialogContent" state="open" data-testid="framer-slot">
          Framer Content
        </MotionSlot>
      </TesseraMotionProvider>,
    );

    const slot = screen.getByTestId('framer-slot');
    expect(slot).toHaveAttribute('data-motion-adapter', 'framer');
    expect(slot).toHaveAttribute('data-motion-preset', 'dialogContent');

    rerender(
      <TesseraMotionProvider adapter={framerAdapter} enabled={false}>
        <MotionSlot preset="dialogContent" state="open" data-testid="framer-slot">
          Framer Content
        </MotionSlot>
      </TesseraMotionProvider>,
    );

    expect(screen.getByTestId('framer-slot')).not.toHaveAttribute('data-motion-adapter');
    expect(screen.getByTestId('framer-slot')).toHaveAttribute('data-motion-disabled', 'true');
  });

  it('cancels pending rAF callbacks on unmount and prevents post-unmount execution', () => {
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');
    let rafCallback: FrameRequestCallback | null = null;
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallback = cb;
      return 42;
    });

    const work = vi.fn();
    let scheduleFn: ((fn: () => void) => void) | null = null;

    const { unmount } = render(
      <RafHarness
        onMount={(schedule) => {
          scheduleFn = schedule;
        }}
      />,
    );

    scheduleFn?.(work);
    unmount();

    expect(cancelSpy).toHaveBeenCalledWith(42);
    // Even if a queued frame fires later, mountedRef prevents callback execution
    rafCallback?.(16);
    expect(work).not.toHaveBeenCalled();
  });

  it('cleans up CursorFollower, Parallax, and ParticleBurst listeners/frames under repeated interactions', () => {
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');
    let nextId = 1;
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => nextId++);

    const fillRect = vi.fn();
    const clearRect = vi.fn();
    const beginPath = vi.fn();
    const arc = vi.fn();
    const fill = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      clearRect,
      fillRect,
      beginPath,
      arc,
      fill,
      globalAlpha: 1,
      fillStyle: '#000',
    } as unknown as CanvasRenderingContext2D);

    const { container, unmount } = render(
      <div data-testid="stage" style={{ position: 'relative' }}>
        <CursorFollower data-testid="cursor" />
        <Parallax data-testid="parallax">Layer</Parallax>
        <ParticleBurst triggerKey={1} count={12} data-testid="particles" />
        <ScrollProgress variant="bar" data-testid="progress" />
      </div>,
    );

    const stage = screen.getByTestId('stage');
    for (let i = 0; i < 150; i += 1) {
      fireEvent.pointerMove(stage, { clientX: i, clientY: i * 2 });
      fireEvent.scroll(window);
    }

    expect(container.querySelector('[data-motion-cursor-follower="true"]')).toBeInTheDocument();
    expect(screen.getByTestId('parallax')).toHaveAttribute('data-motion-parallax', 'active');
    expect(screen.getByTestId('progress')).toHaveAttribute('role', 'progressbar');

    unmount();
    expect(cancelSpy).toHaveBeenCalled();
  });

  it('handles missing IntersectionObserver and missing Canvas 2D context gracefully', () => {
    const originalIO = globalThis.IntersectionObserver;
    // @ts-expect-error simulating legacy browser without IntersectionObserver
    delete globalThis.IntersectionObserver;
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    render(
      <div>
        <ScrollReveal data-testid="fallback-reveal">Visible Immediately</ScrollReveal>
        <ParticleBurst triggerKey={2} data-testid="fallback-particles" />
      </div>,
    );

    expect(screen.getByTestId('fallback-reveal')).toHaveAttribute('data-motion-reveal', 'visible');
    expect(screen.getByTestId('fallback-particles')).toBeInTheDocument();

    globalThis.IntersectionObserver = originalIO;
  });

  it('renders SectionTransition, StaggerGroup, TextReveal, AnimatedGradient, AnimatedBorder, and SvgPathDraw', () => {
    const { rerender } = render(
      <div>
        <AnimatedGradient speed="fast" data-testid="gradient">
          Gradient
        </AnimatedGradient>
        <AnimatedBorder data-testid="border">Bordered</AnimatedBorder>
        <SvgPathDraw d="M 4 20 L 80 20" replayKey={1} data-testid="svg-draw" />
        <TextReveal text="Tessera Motion" mode="word" data-testid="text-reveal" />
        <StaggerGroup trigger="mount" data-testid="stagger">
          <StaggerItem>One</StaggerItem>
          <StaggerItem>Two</StaggerItem>
        </StaggerGroup>
        <SectionTransition activeKey="a" data-testid="section">
          Section A
        </SectionTransition>
      </div>,
    );

    expect(screen.getByTestId('gradient')).toHaveAttribute('data-motion-gradient', 'fast');
    expect(screen.getByTestId('border')).toHaveAttribute('data-motion-border', 'active');
    expect(screen.getByTestId('svg-draw')).toBeInTheDocument();
    expect(screen.getByTestId('text-reveal')).toHaveAttribute('aria-label', 'Tessera Motion');
    expect(screen.getByTestId('stagger')).toHaveAttribute('data-motion-stagger', 'visible');
    expect(screen.getByTestId('section')).toHaveTextContent('Section A');

    rerender(
      <SectionTransition activeKey="b" data-testid="section">
        Section B
      </SectionTransition>,
    );
    expect(screen.getByTestId('section')).toHaveTextContent('Section B');
  });

  it('lazy-loads GSAP for MorphingShape and reverts GSAP context on unmount', async () => {
    const mod = await loadGsap();
    const revertSpy = vi.fn();
    const contextSpy = vi.spyOn(mod.default, 'context').mockImplementation((cb) => {
      cb({} as gsap.Context);
      return { revert: revertSpy } as unknown as gsap.Context;
    });

    const { unmount } = render(<MorphingShape data-testid="morph" />);
    expect(screen.getByTestId('morph')).toHaveAttribute('data-motion-gsap', 'active');

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(contextSpy).toHaveBeenCalled();
    unmount();
    expect(revertSpy).toHaveBeenCalledTimes(1);
  });

  it('renders cleanly in SSR via renderToString without browser globals', () => {
    const html = renderToString(
      <TesseraMotionProvider preset="smooth">
        <MotionSlot preset="smooth">Slot</MotionSlot>
        <ScrollReveal>Reveal</ScrollReveal>
        <Parallax>Parallax</Parallax>
        <StaggerGroup>
          <StaggerItem>Item</StaggerItem>
        </StaggerGroup>
        <SectionTransition activeKey="ssr">Section</SectionTransition>
        <ScrollProgress variant="ring" />
        <AnimatedGradient>Gradient</AnimatedGradient>
        <AnimatedBorder>Border</AnimatedBorder>
        <ParticleBurst triggerKey={0} />
        <SvgPathDraw d="M0 0 L10 10" />
        <TextReveal text="SSR Safe" />
        <CursorFollower />
        <MorphingShape />
      </TesseraMotionProvider>,
    );

    expect(html).toContain('Slot');
    expect(html).toContain('Reveal');
    expect(html).toContain('SSR Safe');
    expect(html).toContain('ts-morphing-shape');
  });
});
