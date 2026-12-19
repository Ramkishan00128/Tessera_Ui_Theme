import { useRef, useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardExpandableContent,
  CardHeader,
  CardTitle,
  Code,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Heading,
  MobileNav,
  MorphingMenu,
  Numeric,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Stack,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  type ButtonFeedbackState,
} from '@tessera-ui/components';
import { ArrowRightIcon, CheckIcon, ChevronDownIcon, SparkIcon } from '@tessera-ui/icons';
import {
  AnimatedBorder,
  AnimatedGradient,
  CursorFollower,
  MOTION_EASINGS,
  MotionSlot,
  Parallax,
  ParticleBurst,
  SIGNATURE_PRESETS,
  ScrollProgress,
  ScrollReveal,
  SectionTransition,
  StaggerGroup,
  SvgPathDraw,
  TextReveal,
  type MotionEasingName,
  type MotionOverrideConfig,
  type MotionTrigger,
  type ReducedMotionPolicy,
  type SignatureMotionPreset,
} from '@tessera-ui/motion';
import { MorphingShape } from '@tessera-ui/motion/gsap';

const SIGNATURE_IDS = Object.keys(SIGNATURE_PRESETS) as SignatureMotionPreset[];
const EASING_IDS = Object.keys(MOTION_EASINGS) as MotionEasingName[];
const TRIGGER_CHOICES: MotionTrigger[] = ['mount', 'hover', 'press', 'inView'];

export interface PlaygroundMotionState {
  preset: SignatureMotionPreset;
  duration: number;
  delay: number;
  easing: MotionEasingName;
  stiffness: number;
  damping: number;
  trigger: MotionTrigger;
  enabled: boolean;
  reducedMotion: ReducedMotionPolicy;
  useFramerAdapter: boolean;
}

interface MotionPlaygroundProps {
  state: PlaygroundMotionState;
  onChange: (next: PlaygroundMotionState) => void;
  onReset: () => void;
  surfaceVariant: 'default' | 'glass';
}

export function MotionPlayground({
  state,
  onChange,
  onReset,
  surfaceVariant,
}: MotionPlaygroundProps) {
  const [replayKey, setReplayKey] = useState(1);
  const [feedbackState, setFeedbackState] = useState<ButtonFeedbackState>('idle');
  const [cardExpanded, setCardExpanded] = useState(false);
  const [morphNavId, setMorphNavId] = useState('overview');
  const [sectionKey, setSectionKey] = useState('section-a');
  const [particleKey, setParticleKey] = useState(0);
  const [copiedCode, setCopiedCode] = useState(false);
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const cursorArenaRef = useRef<HTMLDivElement | null>(null);

  const selectPreset = (preset: SignatureMotionPreset) => {
    const def = SIGNATURE_PRESETS[preset];
    onChange({
      ...state,
      preset,
      duration: def.duration,
      delay: def.delay,
      easing: def.easing,
      stiffness: def.stiffness,
      damping: def.damping,
      trigger: def.trigger,
    });
    setReplayKey((k) => k + 1);
  };

  const runFeedbackCycle = () => {
    setFeedbackState('loading');
    window.setTimeout(() => {
      setFeedbackState('success');
      setParticleKey((k) => k + 1);
      window.setTimeout(() => setFeedbackState('idle'), 1400);
    }, 750);
  };

  const overrides: MotionOverrideConfig = {
    duration: state.duration,
    delay: state.delay,
    easing: state.easing,
    stiffness: state.stiffness,
    damping: state.damping,
    trigger: state.trigger,
  };

  const generatedCode = `<TesseraMotionProvider
  adapter={${state.useFramerAdapter ? 'framerAdapter' : 'null'}}
  enabled={${state.enabled}}
  reducedMotion="${state.reducedMotion}"
  preset="${state.preset}"
  config={{
    duration: ${state.duration},
    delay: ${state.delay},
    easing: '${state.easing}',
    stiffness: ${state.stiffness},
    damping: ${state.damping},
    trigger: '${state.trigger}',
  }}
>
  <MotionSlot preset="${state.preset}">
    <Button magnetic ripple effect="shimmer">Launch Action</Button>
  </MotionSlot>
</TesseraMotionProvider>`;

  const handleCopySnippet = async () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(generatedCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1600);
    }
  };

  return (
    <TooltipProvider delayDuration={180}>
      <div className="mx-auto max-w-[92rem] px-4 py-8 sm:px-6 sm:py-10">
        <header className="mb-8 border-b border-[var(--ts-border-subtle)] pb-6">
          <div className="mb-2 font-mono text-xs text-[var(--ts-accent-ink)] tabular-nums">
            Physics &amp; Spring Workbench · CSS-First + Optional Framer / GSAP
          </div>
          <h1 className="ts-docs-page-title mb-2">Motion Playground</h1>
          <Text size="md" tone="secondary" className="max-w-2xl leading-relaxed">
            Tune presets, durations, spring stiffness, damping, and reduced-motion policies in real
            time and copy the generated provider configuration directly into your app.
          </Text>
        </header>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[21rem_minmax(0,1fr)]">
          <aside
            className="flex flex-col gap-5 lg:sticky lg:top-24"
            aria-label="Motion configuration"
          >
            <Card>
              <CardContent className="p-5">
                <Stack gap="md">
                  <div className="flex items-center justify-between gap-2">
                    <Text role="label" size="sm">
                      Motion Presets
                    </Text>
                    <button
                      type="button"
                      onClick={onReset}
                      className="text-xs font-medium text-ink-secondary hover:text-ink-primary whitespace-nowrap"
                    >
                      Reset
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {SIGNATURE_IDS.map((id) => {
                      const def = SIGNATURE_PRESETS[id];
                      const active = state.preset === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => selectPreset(id)}
                          className={`flex flex-col items-start gap-0.5 rounded-[var(--ts-radius-control)] border px-3 py-2 text-left text-xs font-medium transition-colors ${
                            active
                              ? 'border-accent bg-accent-soft text-accent-ink'
                              : 'border-border-subtle bg-canvas text-ink-primary hover:border-border-strong'
                          }`}
                        >
                          <span>{def.label}</span>
                          <span className="text-[11px] font-normal tabular-nums text-ink-muted">
                            {def.duration}ms · {def.physics}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="mp-duration"
                        className="ts-text ts-text--label ts-text--label-sm"
                      >
                        Duration
                      </label>
                      <Numeric size="sm">{state.duration} ms</Numeric>
                    </div>
                    <input
                      id="mp-duration"
                      type="range"
                      min={0}
                      max={900}
                      step={20}
                      value={state.duration}
                      className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
                      onChange={(e) => onChange({ ...state, duration: Number(e.target.value) })}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="mp-delay"
                        className="ts-text ts-text--label ts-text--label-sm"
                      >
                        Delay
                      </label>
                      <Numeric size="sm">{state.delay} ms</Numeric>
                    </div>
                    <input
                      id="mp-delay"
                      type="range"
                      min={0}
                      max={300}
                      step={10}
                      value={state.delay}
                      className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
                      onChange={(e) => onChange({ ...state, delay: Number(e.target.value) })}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="mp-stiffness"
                        className="ts-text ts-text--label ts-text--label-sm"
                      >
                        Spring Stiffness
                      </label>
                      <Numeric size="sm">{state.stiffness}</Numeric>
                    </div>
                    <input
                      id="mp-stiffness"
                      type="range"
                      min={100}
                      max={700}
                      step={20}
                      value={state.stiffness}
                      className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
                      onChange={(e) => onChange({ ...state, stiffness: Number(e.target.value) })}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="mp-damping"
                        className="ts-text ts-text--label ts-text--label-sm"
                      >
                        Spring Damping
                      </label>
                      <Numeric size="sm">{state.damping}</Numeric>
                    </div>
                    <input
                      id="mp-damping"
                      type="range"
                      min={8}
                      max={60}
                      step={2}
                      value={state.damping}
                      className="w-full cursor-pointer accent-[var(--ts-accent-solid)]"
                      onChange={(e) => onChange({ ...state, damping: Number(e.target.value) })}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="mp-easing" className="ts-text ts-text--label ts-text--label-sm">
                      Easing Curve
                    </label>
                    <select
                      id="mp-easing"
                      value={state.easing}
                      onChange={(e) =>
                        onChange({ ...state, easing: e.target.value as MotionEasingName })
                      }
                      className="h-9 rounded-[var(--ts-radius-control)] border border-border-default bg-canvas px-2.5 text-xs text-ink-primary"
                    >
                      {EASING_IDS.map((id) => (
                        <option key={id} value={id}>
                          {MOTION_EASINGS[id].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Text role="label" size="sm">
                      Trigger Condition
                    </Text>
                    <div className="flex flex-wrap gap-1.5">
                      {TRIGGER_CHOICES.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => onChange({ ...state, trigger: t })}
                          className={`whitespace-nowrap rounded-[var(--ts-radius-control)] border px-2.5 py-1 text-xs font-medium ${
                            state.trigger === t
                              ? 'border-accent bg-accent text-ink-on-accent'
                              : 'border-border-subtle bg-canvas text-ink-secondary hover:border-border-strong'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Text role="label" size="sm">
                      Reduced Motion &amp; Engine
                    </Text>
                    <div className="flex flex-wrap gap-1.5">
                      {(['user', 'always', 'never'] as ReducedMotionPolicy[]).map((pol) => (
                        <button
                          key={pol}
                          type="button"
                          onClick={() => onChange({ ...state, reducedMotion: pol })}
                          className={`whitespace-nowrap rounded-[var(--ts-radius-control)] border px-2.5 py-1 text-xs font-medium ${
                            state.reducedMotion === pol
                              ? 'border-accent bg-accent text-ink-on-accent'
                              : 'border-border-subtle bg-canvas text-ink-secondary hover:border-border-strong'
                          }`}
                        >
                          {pol}
                        </button>
                      ))}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => onChange({ ...state, enabled: !state.enabled })}
                        className={`whitespace-nowrap rounded-[var(--ts-radius-control)] border px-2.5 py-1 text-xs font-medium ${
                          state.enabled
                            ? 'border-accent bg-accent-soft text-accent-ink'
                            : 'border-border-subtle bg-canvas text-ink-secondary'
                        }`}
                      >
                        {state.enabled ? 'Animations On' : 'Animations Off'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({ ...state, useFramerAdapter: !state.useFramerAdapter })
                        }
                        className={`whitespace-nowrap rounded-[var(--ts-radius-control)] border px-2.5 py-1 text-xs font-medium ${
                          state.useFramerAdapter
                            ? 'border-accent bg-accent-soft text-accent-ink'
                            : 'border-border-subtle bg-canvas text-ink-secondary'
                        }`}
                      >
                        {state.useFramerAdapter ? 'Motion Adapter' : 'CSS-Only Tier'}
                      </button>
                    </div>
                  </div>
                </Stack>
              </CardContent>
            </Card>
          </aside>

          <main className="flex flex-col gap-6">
            <Card surface={surfaceVariant}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle>Live Preset Stage</CardTitle>
                    <CardDescription>
                      {SIGNATURE_PRESETS[state.preset].label} · {state.duration}ms · stiffness{' '}
                      {state.stiffness} · damping {state.damping}
                    </CardDescription>
                  </div>
                  <Button size="sm" variant="solid" onClick={() => setReplayKey((k) => k + 1)}>
                    Replay Entrance
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <MotionSlot key={replayKey} preset={state.preset} config={overrides}>
                    <div className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-canvas p-5">
                      <Heading level={3} size="sm">
                        <TextReveal
                          key={`tr-${replayKey}`}
                          text="Fluid physics grounded in OKLCH surfaces"
                          preset={state.preset}
                          config={overrides}
                        />
                      </Heading>
                      <Text role="body" size="sm" tone="secondary" className="mt-2">
                        Adjust preset, duration, stiffness, or reduced-motion controls on the left
                        and replay to verify interruptible motion across every layer.
                      </Text>
                    </div>
                  </MotionSlot>

                  <div className="flex flex-col justify-between gap-3 rounded-[var(--ts-radius-control)] border border-border-subtle bg-canvas p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Text role="label" size="sm">
                        Live Provider Configuration
                      </Text>
                      <Button size="sm" variant="outline" onClick={handleCopySnippet}>
                        {copiedCode && <CheckIcon size={14} />}
                        {copiedCode ? 'Copied' : 'Copy TSX'}
                      </Button>
                    </div>
                    <pre className="m-0 max-h-40 overflow-auto font-mono text-xs leading-relaxed text-ink-secondary">
                      {generatedCode}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card surface={surfaceVariant}>
              <CardHeader>
                <CardTitle>Button Kinetic Suite</CardTitle>
                <CardDescription>
                  Magnetic pointer pull, spring press, origin ripple, animated gradient, border
                  trace, shimmer, icon transitions, and loading/success feedback.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="solid"
                    magnetic
                    ripple
                    motionPreset={state.preset}
                    motionConfig={overrides}
                    trailingIcon={<ArrowRightIcon size={15} />}
                  >
                    Magnetic + Ripple
                  </Button>

                  <Button
                    variant="solid"
                    effect="gradient"
                    ripple
                    leadingIcon={<SparkIcon size={15} />}
                  >
                    Animated Gradient
                  </Button>

                  <Button variant="outline" effect="borderTrace">
                    Border Trace
                  </Button>

                  <Button
                    variant="secondary"
                    effect="shimmer"
                    trailingIcon={<ArrowRightIcon size={15} />}
                  >
                    Shimmer Pass
                  </Button>

                  <div className="relative inline-flex">
                    <Button variant="solid" feedback={feedbackState} onClick={runFeedbackCycle}>
                      {feedbackState === 'loading'
                        ? 'Saving...'
                        : feedbackState === 'success'
                          ? 'Saved'
                          : 'Trigger Feedback'}
                    </Button>
                    <ParticleBurst triggerKey={particleKey} />
                  </div>

                  <Button
                    variant="danger"
                    feedback={feedbackState === 'error' ? 'error' : 'idle'}
                    onClick={() => {
                      setFeedbackState('error');
                      window.setTimeout(() => setFeedbackState('idle'), 1200);
                    }}
                  >
                    Error State
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Card
                surface={surfaceVariant}
                tilt={{ maxDeg: 9, perspective: 900 }}
                spotlight
                borderGlow
                hoverElevation
              >
                <CardHeader>
                  <CardTitle>3D Tilt · Spotlight · Border Glow</CardTitle>
                  <CardDescription>
                    Move pointer across this surface to inspect cached-rect rAF CSS-var tracking.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Text role="body" size="sm" tone="secondary">
                    Zero React state updates on pointermove—coordinates update GPU transform and
                    radial mask variables smoothly.
                  </Text>
                  <div className="mt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      aria-expanded={cardExpanded}
                      onClick={() => setCardExpanded((prev) => !prev)}
                    >
                      {cardExpanded ? 'Collapse Details' : 'Expand Details'}
                    </Button>
                  </div>
                  <CardExpandableContent expanded={cardExpanded} className="mt-3">
                    <div className="border-t border-border-subtle pt-3 text-sm text-ink-secondary">
                      Expandable card region animates via CSS grid-template-rows and opacity without
                      measuring scrollHeight on every frame.
                    </div>
                  </CardExpandableContent>
                </CardContent>
              </Card>

              <Card surface={surfaceVariant}>
                <CardHeader>
                  <CardTitle>Navigation &amp; Overlay Primitives</CardTitle>
                  <CardDescription>
                    Sliding active indicator, morphing menu, origin popover, backdrop-blur dialog,
                    and directional drawer.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Stack gap="md">
                    <Tabs defaultValue="tabs-motion">
                      <TabsList indicatorVariant="pill">
                        <TabsTrigger value="tabs-motion">Sliding Tabs</TabsTrigger>
                        <TabsTrigger value="tabs-morph">Morphing Nav</TabsTrigger>
                        <TabsTrigger value="tabs-menu">Dropdown &amp; Mobile</TabsTrigger>
                      </TabsList>

                      <TabsContent value="tabs-motion">
                        <Text role="body" size="sm" tone="secondary">
                          The active pill indicator tracks tab geometry via ResizeObserver and
                          animates with GPU transforms.
                        </Text>
                      </TabsContent>

                      <TabsContent value="tabs-morph">
                        <MorphingMenu
                          activeId={morphNavId}
                          onSelect={setMorphNavId}
                          items={[
                            {
                              id: 'overview',
                              label: 'Overview',
                              description: 'Spring-tracked hover & active backdrop indicator.',
                            },
                            {
                              id: 'tokens',
                              label: 'Tokens',
                              description: 'OKLCH contrast pairs bound to motion surfaces.',
                            },
                            {
                              id: 'physics',
                              label: 'Physics',
                              description: 'Interruptible spring stiffness & damping curves.',
                            },
                          ]}
                        />
                      </TabsContent>

                      <TabsContent value="tabs-menu">
                        <div className="flex flex-wrap items-center gap-2">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                size="sm"
                                variant="outline"
                                trailingIcon={<ChevronDownIcon size={14} />}
                              >
                                Actions Menu
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuLabel>Preset Actions</DropdownMenuLabel>
                              <DropdownMenuItem onSelect={() => selectPreset('spring')}>
                                Apply Spring Preset
                              </DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => selectPreset('cinematic')}>
                                Apply Cinematic Preset
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onSelect={() => setReplayKey((k) => k + 1)}>
                                Replay Stage
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>

                          <MobileNav
                            activeId={morphNavId}
                            items={[
                              {
                                id: 'overview',
                                label: 'Motion Overview',
                                onSelect: () => setMorphNavId('overview'),
                              },
                              {
                                id: 'tokens',
                                label: 'Token System',
                                onSelect: () => setMorphNavId('tokens'),
                              },
                              {
                                id: 'physics',
                                label: 'Spring Physics',
                                onSelect: () => setMorphNavId('physics'),
                              },
                            ]}
                          />
                        </div>
                      </TabsContent>
                    </Tabs>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="solid">
                            Open Dialog
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Backdrop Blur &amp; Spring Modal</DialogTitle>
                            <DialogDescription>
                              Focus-trapped modal coordinated by Presence and CSS/Motion spring
                              presets.
                            </DialogDescription>
                          </DialogHeader>
                          <DialogFooter>
                            <DialogClose asChild>
                              <Button size="sm" variant="outline">
                                Close
                              </Button>
                            </DialogClose>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>

                      <Drawer>
                        <DrawerTrigger asChild>
                          <Button size="sm" variant="secondary">
                            Open Drawer
                          </Button>
                        </DrawerTrigger>
                        <DrawerContent side="right">
                          <DrawerHeader>
                            <DrawerTitle>Slide-Over Drawer</DrawerTitle>
                            <DrawerDescription>
                              Directional axis slide with backdrop blur and Escape dismissal.
                            </DrawerDescription>
                          </DrawerHeader>
                          <DrawerFooter>
                            <DrawerClose asChild>
                              <Button size="sm" variant="solid">
                                Done
                              </Button>
                            </DrawerClose>
                          </DrawerFooter>
                        </DrawerContent>
                      </Drawer>

                      <Popover>
                        <PopoverTrigger asChild>
                          <Button size="sm" variant="outline">
                            Popover
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent>
                          <Text role="label" size="sm">
                            Origin-Aware Popover
                          </Text>
                          <Text role="body" size="sm" tone="secondary" className="mt-1">
                            Scales from the anchor edge computed by Floating UI.
                          </Text>
                          <div className="mt-3">
                            <PopoverClose asChild>
                              <Button size="sm" variant="ghost">
                                Dismiss
                              </Button>
                            </PopoverClose>
                          </div>
                        </PopoverContent>
                      </Popover>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button size="sm" variant="ghost">
                            Hover Tooltip
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Snappy origin-aware tooltip</TooltipContent>
                      </Tooltip>
                    </div>
                  </Stack>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Card surface={surfaceVariant}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <CardTitle>Scroll, Parallax &amp; Section Transitions</CardTitle>
                      <CardDescription>
                        Scroll inside the viewport below to drive ScrollProgress, Parallax, and
                        ScrollReveal.
                      </CardDescription>
                    </div>
                    <ScrollProgress variant="ring" targetRef={scrollBoxRef} size={36} />
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollProgress variant="bar" targetRef={scrollBoxRef} className="mb-3" />
                  <div
                    ref={scrollBoxRef}
                    className="h-48 overflow-y-auto rounded-[var(--ts-radius-control)] border border-border-subtle bg-canvas p-4"
                  >
                    <StaggerGroup
                      trigger="mount"
                      preset={state.preset}
                      className="flex flex-col gap-3"
                    >
                      <div className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface p-3 text-sm">
                        01. Staggered item entrance
                      </div>
                      <Parallax scrollContainerRef={scrollBoxRef} speed={0.22} maxOffset={24}>
                        <div className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface p-3 text-sm">
                          02. Parallax layer responds to container scroll
                        </div>
                      </Parallax>
                      <ScrollReveal preset={state.preset} config={overrides}>
                        <div className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface p-3 text-sm">
                          03. IntersectionObserver scroll reveal
                        </div>
                      </ScrollReveal>
                      <div className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface p-3 text-sm">
                        04. Bottom anchor to exercise scroll progress ring
                      </div>
                    </StaggerGroup>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        variant={sectionKey === 'section-a' ? 'solid' : 'outline'}
                        onClick={() => setSectionKey('section-a')}
                      >
                        Section A
                      </Button>
                      <Button
                        size="sm"
                        variant={sectionKey === 'section-b' ? 'solid' : 'outline'}
                        onClick={() => setSectionKey('section-b')}
                      >
                        Section B
                      </Button>
                    </div>
                    <SectionTransition
                      activeKey={sectionKey}
                      preset={state.preset}
                      config={overrides}
                    >
                      <Code>
                        {sectionKey === 'section-a' ? 'Active: Architecture' : 'Active: Physics'}
                      </Code>
                    </SectionTransition>
                  </div>
                </CardContent>
              </Card>

              <Card surface={surfaceVariant}>
                <CardHeader>
                  <CardTitle>Advanced Effects &amp; Selective GSAP</CardTitle>
                  <CardDescription>
                    SVG path drawing, animated gradient/border, cursor follower, and lazy-loaded
                    GSAP shape morphing.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <AnimatedBorder>
                      <AnimatedGradient className="flex flex-col items-center justify-center gap-2 p-4">
                        <MorphingShape className="h-20 w-20 text-accent" />
                        <Text role="caption">Lazy GSAP Timeline Morph</Text>
                      </AnimatedGradient>
                    </AnimatedBorder>

                    <div
                      ref={cursorArenaRef}
                      className="relative flex flex-col items-center justify-center gap-2 overflow-hidden rounded-[var(--ts-radius-control)] border border-border-subtle bg-canvas p-4"
                    >
                      <CursorFollower containerRef={cursorArenaRef} size={140} />
                      <SvgPathDraw
                        replayKey={replayKey}
                        d="M8 28 C 26 6, 46 34, 64 16 C 80 2, 98 30, 112 14"
                        className="relative z-10 h-12 w-32 text-accent"
                      />
                      <Text role="caption" className="relative z-10">
                        SVG Path Draw · Cursor Halo
                      </Text>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
