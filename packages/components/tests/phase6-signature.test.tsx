import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { ThemeScope } from '@tessera-ui/core';
import { TesseraMotionProvider } from '@tessera-ui/motion';
import {
  AnimatedGradientBorder,
  AnimatedNav,
  AnimatedText,
  InteractiveBackground,
  InteractiveGlassPanel,
  MagneticButton,
  MorphingContainer,
  ParticleCanvas,
  PerspectiveCard,
  PerspectiveLayer,
  ScrollStorytelling,
  SpotlightCard,
} from '../src/signature/index.ts';

describe('Phase 6 — Signature Visual Components', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders all signature surfaces, enforces rAF cleanup on ParticleCanvas, and preserves AnimatedText screen-reader labels', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      setTransform: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');
    let rafCounter = 1;
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => {
      rafCounter += 1;
      return rafCounter;
    });

    const onNavChange = vi.fn();

    const { container, unmount } = render(
      <div>
        <SpotlightCard data-testid="spot">Spotlight Body</SpotlightCard>
        <MagneticButton data-testid="mag">Magnetic</MagneticButton>
        <AnimatedGradientBorder paused data-testid="grad">
          Bordered Content
        </AnimatedGradientBorder>
        <InteractiveGlassPanel data-testid="glass">Glass Surface</InteractiveGlassPanel>
        <MorphingContainer stateKey="open" shape="expanded">
          Morph Content
        </MorphingContainer>
        <AnimatedText as="h2" variant="word-reveal" text="Spatial Craft" />
        <AnimatedText as="span" variant="number-ticker" value={99.5} formatValue={(v) => `${v}%`} />
        <InteractiveBackground variant="grid">BG Surface</InteractiveBackground>
        <PerspectiveCard data-testid="persp">
          <PerspectiveLayer depth={12}>Parallax Layer</PerspectiveLayer>
        </PerspectiveCard>
        <AnimatedNav
          variant="pill"
          value="one"
          onValueChange={onNavChange}
          items={[
            { id: 'one', label: 'One' },
            { id: 'two', label: 'Two' },
          ]}
        />
        <ScrollStorytelling
          steps={[
            {
              id: 'st-1',
              title: 'Step One',
              description: 'First stage',
              stageContent: <div>Stage One Content</div>,
            },
            {
              id: 'st-2',
              title: 'Step Two',
              description: 'Second stage',
              stageContent: <div>Stage Two Content</div>,
            },
          ]}
        />
        <ParticleCanvas density={16}>Canvas Overlay</ParticleCanvas>
      </div>,
    );

    // Repeated pointer stress test on spotlight, magnetic, perspective without leaks
    const spot = screen.getByTestId('spot');
    const mag = screen.getByTestId('mag');
    const persp = screen.getByTestId('persp');
    for (let i = 0; i < 25; i += 1) {
      fireEvent.pointerMove(spot, { clientX: 10 + i, clientY: 20 + i });
      fireEvent.pointerMove(mag, { clientX: 10 + i, clientY: 15 + i });
      fireEvent.pointerMove(persp, { clientX: 15 + i, clientY: 25 + i });
    }
    fireEvent.pointerLeave(spot);
    fireEvent.pointerLeave(mag);
    fireEvent.pointerLeave(persp);
    expect(spot.style.getPropertyValue('--ts-spotlight-opacity')).toBe('0');

    // AnimatedText preserves intact aria-label for screen readers
    expect(screen.getByRole('heading', { level: 2 })).toHaveAttribute(
      'aria-label',
      'Spatial Craft',
    );

    // AnimatedNav roving keyboard selection
    const firstTab = screen.getByRole('tab', { name: 'One' });
    fireEvent.keyDown(firstTab, { key: 'ArrowRight' });
    expect(onNavChange).toHaveBeenCalledWith('two');

    // ScrollStorytelling tab switch updates stage
    fireEvent.click(screen.getByRole('tab', { name: /Step Two/ }));
    expect(screen.getByText('Stage Two Content')).toBeInTheDocument();

    await act(async () => {
      await import('motion/react');
      await Promise.resolve();
      await Promise.resolve();
    });

    const results = await axe(container);
    expect(results).toHaveNoViolations();

    unmount();
    expect(cancelSpy).toHaveBeenCalled();
  });

  it('respects reducedMotion="always", dark ThemeScope a11y, and SSR renderToString', async () => {
    const { container } = render(
      <ThemeScope theme="luxury" colorScheme="dark">
        <TesseraMotionProvider reducedMotion="always">
          <SpotlightCard data-testid="rm-spot">Reduced Spotlight</SpotlightCard>
          <AnimatedGradientBorder data-testid="rm-grad">Reduced Border</AnimatedGradientBorder>
          <ParticleCanvas data-testid="rm-canvas">Reduced Canvas</ParticleCanvas>
          <AnimatedText as="span" variant="number-ticker" value={42} />
        </TesseraMotionProvider>
      </ThemeScope>,
    );

    expect(screen.getByTestId('rm-spot')).toHaveAttribute('data-motion-reduced', 'true');
    expect(screen.getByTestId('rm-grad')).toHaveAttribute('data-paused', 'true');
    expect(screen.getByTestId('rm-canvas')).toHaveAttribute('data-motion-reduced', 'true');
    expect(screen.getByText('42')).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();

    const ssrHtml = renderToString(
      <TesseraMotionProvider>
        <SpotlightCard>SSR Spot</SpotlightCard>
        <AnimatedText text="SSR Text" />
        <PerspectiveCard>
          <PerspectiveLayer>SSR Depth</PerspectiveLayer>
        </PerspectiveCard>
      </TesseraMotionProvider>,
    );
    expect(ssrHtml).toContain('SSR Spot');
    expect(ssrHtml).toContain('SSR Text');
    expect(ssrHtml).toContain('SSR Depth');
  });
});
