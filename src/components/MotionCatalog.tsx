import { useMemo, useState, type ReactNode } from 'react';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardExpandableContent,
  CardHeader,
  CardTitle,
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
  DropdownMenuTrigger,
  MorphingMenu,
  Popover,
  PopoverContent,
  PopoverTrigger,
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
import { ArrowRightIcon, CheckIcon, ChevronDownIcon } from '@tessera-ui/icons';
import {
  AnimatedBorder,
  AnimatedGradient,
  ParticleBurst,
  ScrollProgress,
  ScrollReveal,
  StaggerGroup,
  SvgPathDraw,
  TextReveal,
} from '@tessera-ui/motion';
import { MorphingShape } from '@tessera-ui/motion/gsap';

type CatalogCategory =
  'All' | 'Buttons' | 'Cards' | 'Navigation' | 'Overlays' | 'Scroll & Page' | 'Advanced & GSAP';

const CATEGORIES: CatalogCategory[] = [
  'All',
  'Buttons',
  'Cards',
  'Navigation',
  'Overlays',
  'Scroll & Page',
  'Advanced & GSAP',
];

interface CatalogEntry {
  id: string;
  title: string;
  category: Exclude<CatalogCategory, 'All'>;
  engine: string;
  summary: string;
  code: string;
  renderPreview: () => ReactNode;
}

export function MotionCatalog({ surfaceVariant }: { surfaceVariant: 'default' | 'glass' }) {
  const [category, setCategory] = useState<CatalogCategory>('All');
  const [query, setQuery] = useState('');
  const [openCodeId, setOpenCodeId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [btnFeedback, setBtnFeedback] = useState<ButtonFeedbackState>('idle');
  const [cardOpen, setCardOpen] = useState(false);
  const [morphId, setMorphId] = useState('design');
  const [burstKey, setBurstKey] = useState(0);
  const [svgKey, setSvgKey] = useState(1);

  const entries: CatalogEntry[] = useMemo(
    () => [
      {
        id: 'button-magnetic-ripple',
        title: 'Magnetic Hover & Pointer Ripple',
        category: 'Buttons',
        engine: 'Motion rAF · CSS Vars',
        summary: 'Tracks pointer delta with cached bounds and emits GPU-composited click ripples.',
        code: `<Button magnetic ripple trailingIcon={<ArrowRightIcon size={15} />}>
  Continue
</Button>`,
        renderPreview: () => (
          <Button magnetic ripple trailingIcon={<ArrowRightIcon size={15} />}>
            Continue
          </Button>
        ),
      },
      {
        id: 'button-effects-feedback',
        title: 'Gradient, Shimmer, Border Trace & Feedback',
        category: 'Buttons',
        engine: 'CSS Keyframes · State Icons',
        summary:
          'Composited sheen, border perimeter trace, and loading/success/error icon transitions.',
        code: `<Button
  effect="shimmer"
  feedback={state}
  onClick={runAsyncAction}
>
  Save Changes
</Button>`,
        renderPreview: () => (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" effect="gradient">
              Gradient
            </Button>
            <Button size="sm" variant="outline" effect="borderTrace">
              Border Trace
            </Button>
            <Button
              size="sm"
              variant="secondary"
              effect="shimmer"
              feedback={btnFeedback}
              onClick={() => {
                setBtnFeedback('loading');
                window.setTimeout(() => {
                  setBtnFeedback('success');
                  window.setTimeout(() => setBtnFeedback('idle'), 1100);
                }, 650);
              }}
            >
              {btnFeedback === 'success' ? 'Done' : 'Run Feedback'}
            </Button>
          </div>
        ),
      },
      {
        id: 'card-tilt-spotlight',
        title: '3D Perspective Tilt & Spotlight',
        category: 'Cards',
        engine: 'rAF · CSS Perspective',
        summary: '3D tilt, hover elevation, cursor spotlight, and border glow without re-renders.',
        code: `<Card tilt={{ maxDeg: 8, perspective: 900 }} spotlight borderGlow hoverElevation>
  <CardHeader><CardTitle>Interactive Surface</CardTitle></CardHeader>
</Card>`,
        renderPreview: () => (
          <Card tilt spotlight borderGlow hoverElevation className="p-4">
            <Text role="label" size="sm">
              Hover to tilt &amp; illuminate
            </Text>
            <Text role="caption" className="mt-1">
              Cached bounding box · transform-only
            </Text>
          </Card>
        ),
      },
      {
        id: 'card-expandable',
        title: 'Card Expand & Collapse',
        category: 'Cards',
        engine: 'CSS Grid Rows · Opacity',
        summary: 'Smooth zero-layout-thrash expand/collapse region integrated into Card.',
        code: `<CardExpandableContent expanded={expanded}>
  <div>Additional architectural specification</div>
</CardExpandableContent>`,
        renderPreview: () => (
          <div>
            <Button
              size="sm"
              variant="outline"
              aria-expanded={cardOpen}
              onClick={() => setCardOpen((o) => !o)}
            >
              {cardOpen ? 'Hide Spec' : 'Show Spec'}
            </Button>
            <CardExpandableContent expanded={cardOpen} className="mt-2">
              <div className="rounded-[var(--ts-radius-control)] border border-border-subtle p-3 text-xs text-ink-secondary">
                Grid row transition preserves document flow with reduced-motion fallback.
              </div>
            </CardExpandableContent>
          </div>
        ),
      },
      {
        id: 'nav-sliding-tabs',
        title: 'Sliding Tabs & Morphing Menu',
        category: 'Navigation',
        engine: 'ResizeObserver · Transform',
        summary: 'Shared sliding indicator for TabsList and hover-following MorphingMenu.',
        code: `<Tabs defaultValue="a">
  <TabsList indicatorVariant="underline">
    <TabsTrigger value="a">Tokens</TabsTrigger>
    <TabsTrigger value="b">Motion</TabsTrigger>
  </TabsList>
</Tabs>`,
        renderPreview: () => (
          <div className="flex flex-col gap-3">
            <Tabs defaultValue="tokens">
              <TabsList indicatorVariant="underline">
                <TabsTrigger value="tokens">Tokens</TabsTrigger>
                <TabsTrigger value="motion">Motion</TabsTrigger>
              </TabsList>
              <TabsContent value="tokens">
                <Text role="caption">OKLCH semantic pairs</Text>
              </TabsContent>
              <TabsContent value="motion">
                <Text role="caption">Interruptible spring engine</Text>
              </TabsContent>
            </Tabs>
            <MorphingMenu
              activeId={morphId}
              onSelect={setMorphId}
              items={[
                { id: 'design', label: 'Design' },
                { id: 'code', label: 'Code' },
                { id: 'audit', label: 'Audit' },
              ]}
            />
          </div>
        ),
      },
      {
        id: 'nav-dropdown',
        title: 'Dropdown Menu Transition',
        category: 'Navigation',
        engine: 'Floating UI · Presence',
        summary: 'Origin-aware scale and fade menu with roving focus and typeahead.',
        code: `<DropdownMenu>
  <DropdownMenuTrigger asChild><Button size="sm">Menu</Button></DropdownMenuTrigger>
  <DropdownMenuContent><DropdownMenuItem>Duplicate</DropdownMenuItem></DropdownMenuContent>
</DropdownMenu>`,
        renderPreview: () => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline" trailingIcon={<ChevronDownIcon size={14} />}>
                Open Dropdown
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Inspect Preset</DropdownMenuItem>
              <DropdownMenuItem>Copy Config</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
      {
        id: 'overlay-dialog-drawer',
        title: 'Dialog, Drawer, Popover & Tooltip',
        category: 'Overlays',
        engine: 'Presence · @starting-style',
        summary:
          'Accessible focus-trapped overlays with backdrop blur, edge slide, and origin scaling.',
        code: `<Drawer>
  <DrawerTrigger asChild><Button>Open Drawer</Button></DrawerTrigger>
  <DrawerContent side="right">...</DrawerContent>
</Drawer>`,
        renderPreview: () => (
          <div className="flex flex-wrap gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm" variant="solid">
                  Dialog
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Dialog Transition</DialogTitle>
                  <DialogDescription>Backdrop blur + spring entrance.</DialogDescription>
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
                  Drawer
                </Button>
              </DrawerTrigger>
              <DrawerContent side="bottom">
                <DrawerHeader>
                  <DrawerTitle>Bottom Sheet Drawer</DrawerTitle>
                  <DrawerDescription>Directional slide transition.</DrawerDescription>
                </DrawerHeader>
                <DrawerFooter>
                  <DrawerClose asChild>
                    <Button size="sm" variant="solid">
                      Close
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
                <Text role="caption">Origin-scaled popover surface</Text>
              </PopoverContent>
            </Popover>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="sm" variant="ghost">
                  Tooltip
                </Button>
              </TooltipTrigger>
              <TooltipContent>Accessible tooltip</TooltipContent>
            </Tooltip>
          </div>
        ),
      },
      {
        id: 'scroll-stagger-progress',
        title: 'Scroll Reveal, Stagger & Progress',
        category: 'Scroll & Page',
        engine: 'IntersectionObserver · rAF',
        summary:
          'Compositor-only scroll reveal, staggered lists, parallax, and progress indicators.',
        code: `<StaggerGroup preset="smooth" staggerMs={55}>
  <div>Item 1</div>
  <div>Item 2</div>
</StaggerGroup>`,
        renderPreview: () => (
          <div className="flex flex-col gap-3">
            <ScrollProgress variant="bar" />
            <ScrollReveal preset="smooth">
              <StaggerGroup trigger="mount" staggerMs={45} className="grid grid-cols-3 gap-2">
                <div className="rounded border border-border-subtle p-2 text-center text-xs">
                  One
                </div>
                <div className="rounded border border-border-subtle p-2 text-center text-xs">
                  Two
                </div>
                <div className="rounded border border-border-subtle p-2 text-center text-xs">
                  Three
                </div>
              </StaggerGroup>
            </ScrollReveal>
          </div>
        ),
      },
      {
        id: 'advanced-text-svg-particles',
        title: 'Text Reveal, SVG Draw & Particle Burst',
        category: 'Advanced & GSAP',
        engine: 'Motion · Canvas rAF',
        summary:
          'Accessible segmented text reveal, stroke-dashoffset SVG draw, and bounded particle burst.',
        code: `<TextReveal text="Architectural Motion" mode="word" />
<SvgPathDraw d="M8 28 C 26 6, 98 30, 112 14" />`,
        renderPreview: () => (
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex flex-col gap-1">
              <TextReveal
                key={svgKey}
                text="Architectural Motion"
                className="text-sm font-semibold"
              />
              <SvgPathDraw
                replayKey={svgKey}
                d="M8 28 C 26 6, 46 34, 64 16 C 80 2, 98 30, 112 14"
                className="h-9 w-28 text-accent"
              />
            </div>
            <div className="relative inline-flex">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setBurstKey((k) => k + 1);
                  setSvgKey((k) => k + 1);
                }}
              >
                Replay + Burst
              </Button>
              <ParticleBurst triggerKey={burstKey} />
            </div>
          </div>
        ),
      },
      {
        id: 'advanced-gsap-morph',
        title: 'GSAP Shape Morphing & Gradient Border',
        category: 'Advanced & GSAP',
        engine: 'Lazy GSAP Timeline · CSS',
        summary: 'Selectively lazy-loads GSAP only when mounted and cleans up via gsap.context().',
        code: `import { MorphingShape } from '@tessera-ui/motion/gsap';

<AnimatedBorder>
  <AnimatedGradient>
    <MorphingShape className="h-16 w-16 text-accent" />
  </AnimatedGradient>
</AnimatedBorder>`,
        renderPreview: () => (
          <AnimatedBorder className="inline-block">
            <AnimatedGradient className="flex items-center gap-3 px-4 py-2.5">
              <MorphingShape className="h-12 w-12 text-accent" />
              <Text role="caption">GSAP lazy timeline active</Text>
            </AnimatedGradient>
          </AnimatedBorder>
        ),
      },
    ],
    [btnFeedback, burstKey, cardOpen, morphId, svgKey],
  );

  const filtered = entries.filter((entry) => {
    const matchesCat = category === 'All' || entry.category === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      entry.title.toLowerCase().includes(q) ||
      entry.summary.toLowerCase().includes(q) ||
      entry.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const copyCode = async (id: string, code: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    }
  };

  return (
    <TooltipProvider delayDuration={180}>
      <div className="mx-auto flex max-w-[92rem] flex-col gap-7 px-4 py-8 sm:px-6 sm:py-10">
        <header className="border-b border-[var(--ts-border-subtle)] pb-6">
          <div className="mb-2 font-mono text-xs text-[var(--ts-accent-ink)] tabular-nums">
            3-Tier Progressive Motion · {entries.length} Curated Patterns
          </div>
          <h1 className="ts-docs-page-title mb-2">Motion Catalog</h1>
          <Text size="md" tone="secondary" className="max-w-2xl leading-relaxed">
            Explore GPU-composited CSS springs, magnetic pointer interactions, scroll-linked
            reveals, and lazy-loaded GSAP choreography with copy-ready TSX snippets.
          </Text>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface p-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`whitespace-nowrap rounded-[calc(var(--ts-radius-control)-2px)] px-3 py-1.5 text-xs font-medium transition-colors ${
                  category === cat
                    ? 'bg-accent text-ink-on-accent'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <input
            type="search"
            aria-label="Filter animation catalog"
            placeholder="Filter animations..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-9 w-full rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-3 text-sm text-ink-primary sm:w-64"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((entry) => {
            const codeOpen = openCodeId === entry.id;
            return (
              <Card key={entry.id} surface={surfaceVariant}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Text role="caption">
                      {entry.category} · {entry.engine}
                    </Text>
                    <button
                      type="button"
                      onClick={() => setOpenCodeId(codeOpen ? null : entry.id)}
                      className="text-xs font-medium text-accent-ink hover:underline whitespace-nowrap"
                    >
                      {codeOpen ? 'Hide Code' : 'View Code'}
                    </button>
                  </div>
                  <CardTitle className="mt-1">{entry.title}</CardTitle>
                  <CardDescription>{entry.summary}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-canvas p-4">
                    {entry.renderPreview()}
                  </div>

                  {codeOpen && (
                    <div className="mt-3 rounded-[var(--ts-radius-control)] border border-border-subtle bg-canvas p-3">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <Text role="caption">TSX Example</Text>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => void copyCode(entry.id, entry.code)}
                        >
                          {copiedId === entry.id && <CheckIcon size={13} />}
                          {copiedId === entry.id ? 'Copied' : 'Copy'}
                        </Button>
                      </div>
                      <pre className="m-0 overflow-x-auto font-mono text-xs leading-relaxed text-ink-secondary">
                        {entry.code}
                      </pre>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </TooltipProvider>
  );
}
