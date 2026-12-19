import { useState } from 'react';
import {
  AnimatedGradientBorder,
  AnimatedNav,
  AnimatedText,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  InteractiveBackground,
  InteractiveGlassPanel,
  MagneticButton,
  MorphingContainer,
  ParticleCanvas,
  PerspectiveCard,
  PerspectiveLayer,
  ScrollStorytelling,
  SpotlightCard,
  Stack,
  Text,
} from '@tessera-ui/components';

interface ShowcaseSectionProps {
  surfaceVariant: 'default' | 'glass';
  filterQuery: string;
}

export function SignatureShowcase({ surfaceVariant, filterQuery }: ShowcaseSectionProps) {
  const q = filterQuery.trim().toLowerCase();
  const match = (label: string) => !q || label.toLowerCase().includes(q);

  const [morphMode, setMorphMode] = useState<'compact' | 'expanded'>('compact');
  const [navVal, setNavVal] = useState('overview');
  const [navUnderline, setNavUnderline] = useState('tokens');
  const [navDock, setNavDock] = useState('grid');

  return (
    <Stack gap="lg">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {match('spotlight card cursor') && (
          <SpotlightCard intensity="strong">
            <Text role="caption" className="uppercase tracking-wider">
              SpotlightCard
            </Text>
            <h3 className="mt-2 text-base font-semibold text-ink-primary">
              Cursor Radial Illumination
            </h3>
            <p className="mt-1 text-sm text-ink-secondary">
              rAF-throttled CSS custom properties paint a token-tinted spotlight without React
              re-renders.
            </p>
          </SpotlightCard>
        )}

        {match('animated gradient border') && (
          <AnimatedGradientBorder speed="normal">
            <Text role="caption" className="uppercase tracking-wider">
              AnimatedGradientBorder
            </Text>
            <h3 className="mt-2 text-base font-semibold text-ink-primary">
              Semantic Spectrum Perimeter
            </h3>
            <p className="mt-1 text-sm text-ink-secondary">
              Uses active accent, info, and success tokens with automatic reduced-motion pause.
            </p>
          </AnimatedGradientBorder>
        )}

        {match('interactive glass panel') && (
          <InteractiveGlassPanel elevation="floating">
            <Text role="caption" className="uppercase tracking-wider">
              InteractiveGlassPanel
            </Text>
            <h3 className="mt-2 text-base font-semibold text-ink-primary">
              Specular Glass Surface
            </h3>
            <p className="mt-1 text-sm text-ink-secondary">
              Frosted backdrop blur paired with pointer-tracking specular sheen.
            </p>
          </InteractiveGlassPanel>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {match('magnetic button morphing container') && (
          <Card surface={surfaceVariant}>
            <CardHeader>
              <CardTitle>MagneticButton &amp; MorphingContainer</CardTitle>
              <CardDescription>
                Pointer attraction spring triggers paired with layout-morphing geometry states.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <MagneticButton variant="primary">Launch Release</MagneticButton>
                <MagneticButton
                  variant="outline"
                  onClick={() =>
                    setMorphMode((prev) => (prev === 'compact' ? 'expanded' : 'compact'))
                  }
                >
                  Morph Container ({morphMode})
                </MagneticButton>
              </div>

              <MorphingContainer
                stateKey={morphMode}
                shape={morphMode === 'expanded' ? 'expanded' : 'card'}
              >
                <div className="flex items-center justify-between gap-2">
                  <Text role="label" size="sm">
                    State: {morphMode}
                  </Text>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      setMorphMode((prev) => (prev === 'compact' ? 'expanded' : 'compact'))
                    }
                  >
                    Toggle
                  </Button>
                </div>
                <Text role="body" size="sm" tone="secondary" className="mt-2">
                  {morphMode === 'expanded'
                    ? 'Expanded layout reveals extended release diagnostics, theme parity notes, and motion transition curves smoothly.'
                    : 'Compact geometry state ready to morph smoothly on user action.'}
                </Text>
              </MorphingContainer>
            </CardContent>
          </Card>
        )}

        {match('perspective card 3d parallax animated text') && (
          <Card surface={surfaceVariant}>
            <CardHeader>
              <CardTitle>PerspectiveCard &amp; AnimatedText</CardTitle>
              <CardDescription>
                Multi-depth 3D parallax card layers and screen-reader-safe typographic reveals.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <PerspectiveCard maxTiltDeg={10}>
                <PerspectiveLayer depth={10}>
                  <AnimatedText
                    as="h3"
                    variant="word-reveal"
                    text="Intentional Spatial Hierarchy"
                    className="text-lg font-semibold text-ink-primary"
                  />
                </PerspectiveLayer>
                <PerspectiveLayer depth={24} className="mt-2">
                  <div className="flex items-baseline gap-2">
                    <AnimatedText
                      as="span"
                      variant="number-ticker"
                      value={99.94}
                      formatValue={(v) => `${v.toFixed(2)}%`}
                      className="text-2xl font-bold text-accent-ink"
                    />
                    <Text role="caption">Render stability</Text>
                  </div>
                </PerspectiveLayer>
              </PerspectiveCard>
            </CardContent>
          </Card>
        )}
      </div>

      {match('animated nav indicator pill underline dock') && (
        <Card surface={surfaceVariant}>
          <CardHeader>
            <CardTitle>AnimatedNavIndicator (Pill, Underline &amp; Dock)</CardTitle>
            <CardDescription>
              Sliding indicator tabs supporting ArrowLeft/Right/Home/End keyboard navigation.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <AnimatedNav
              variant="pill"
              value={navVal}
              onValueChange={setNavVal}
              items={[
                { id: 'overview', label: 'Overview' },
                { id: 'metrics', label: 'Metrics' },
                { id: 'deployments', label: 'Deployments' },
              ]}
            />
            <AnimatedNav
              variant="underline"
              value={navUnderline}
              onValueChange={setNavUnderline}
              items={[
                { id: 'tokens', label: 'Tokens' },
                { id: 'primitives', label: 'Primitives' },
                { id: 'patterns', label: 'Patterns' },
              ]}
            />
            <AnimatedNav
              variant="dock"
              value={navDock}
              onValueChange={setNavDock}
              items={[
                { id: 'grid', label: 'Grid' },
                { id: 'charts', label: 'Charts' },
                { id: 'motion', label: 'Motion' },
              ]}
            />
          </CardContent>
        </Card>
      )}

      {match('interactive background particle canvas scroll storytelling') && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <InteractiveBackground variant="grid">
            <Text role="caption" className="uppercase tracking-wider">
              InteractiveBackground
            </Text>
            <h3 className="mt-2 text-lg font-semibold text-ink-primary">
              Reactive Engineering Grid
            </h3>
            <p className="mt-1 text-sm text-ink-secondary">
              Move the pointer to illuminate the underlying grid pattern cleanly via CSS tokens.
            </p>
          </InteractiveBackground>

          <ParticleCanvas height={180} density={28}>
            <Text role="caption" className="uppercase tracking-wider">
              ParticleCanvas
            </Text>
            <h3 className="mt-2 text-lg font-semibold text-ink-primary">
              Token-Colored Constellation
            </h3>
            <p className="mt-1 text-sm text-ink-secondary">
              Reads computed theme CSS variables, pauses offscreen, and cleans up rAF on unmount.
            </p>
          </ParticleCanvas>
        </div>
      )}

      {match('scroll storytelling stage') && (
        <ScrollStorytelling
          steps={[
            {
              id: 'story-1',
              eyebrow: 'Step 01 · Architecture',
              title: 'Zero Hardcoded Color Contract',
              description: 'Every pixel derives directly from OKLCH semantic theme ramps.',
              stageContent: (
                <div>
                  <Text role="label" size="sm">
                    Stage 01: Token Inheritance
                  </Text>
                  <p className="mt-2 text-sm text-ink-secondary">
                    Switching light/dark mode or importing brand JSON updates tables, SVG charts,
                    and HTML5 canvas particles instantaneously.
                  </p>
                </div>
              ),
            },
            {
              id: 'story-2',
              eyebrow: 'Step 02 · Performance',
              title: 'Windowed Virtualization',
              description: 'Render 5,000+ rows while keeping DOM node counts under ~30 items.',
              stageContent: (
                <div>
                  <Text role="label" size="sm">
                    Stage 02: Compositor Budget
                  </Text>
                  <p className="mt-2 text-sm text-ink-secondary">
                    Pointer spotlight and 3D tilt layers update CSS custom properties inside rAF
                    frames without triggering React tree reconciliation.
                  </p>
                </div>
              ),
            },
          ]}
        />
      )}
    </Stack>
  );
}
