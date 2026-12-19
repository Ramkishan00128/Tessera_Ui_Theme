import { useState } from 'react';
import {
  Avatar,
  AvatarGroup,
  Badge,
  Blockquote,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardExpandableContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Code,
  Heading,
  IconButton,
  Kbd,
  Numeric,
  Progress,
  Separator,
  Skeleton,
  SkeletonCard,
  SkeletonText,
  Spinner,
  Stack,
  Text,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  type ButtonFeedbackState,
} from '@tessera-ui/components';
import {
  ArrowRightIcon,
  CheckIcon,
  CommandIcon,
  PlusIcon,
  SearchIcon,
  SparkIcon,
  TrashIcon,
} from '@tessera-ui/icons';
import { ComponentDocCard } from './ShowcaseShell.tsx';

interface ShowcaseSectionProps {
  surfaceVariant: 'default' | 'glass';
  filterQuery: string;
}

const matchesFilter = (q: string, name: string, summary: string) => {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return name.toLowerCase().includes(needle) || summary.toLowerCase().includes(needle);
};

export function BasicShowcase({ surfaceVariant, filterQuery }: ShowcaseSectionProps) {
  const [feedback, setFeedback] = useState<ButtonFeedbackState>('idle');
  const [iconLoading, setIconLoading] = useState(false);
  const [progressVal, setProgressVal] = useState(64);
  const [cardExpanded, setCardExpanded] = useState(false);
  const [skeletonLoaded, setSkeletonLoaded] = useState(false);

  const cycleFeedback = () => {
    setFeedback('loading');
    window.setTimeout(() => {
      setFeedback('success');
      window.setTimeout(() => setFeedback('idle'), 1100);
    }, 650);
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {matchesFilter(filterQuery, 'Button', 'action trigger ripple magnetic shimmer gradient') && (
        <ComponentDocCard
          id="button"
          name="Button"
          category="Basic"
          description="Tactile action trigger with variants, magnetic hover, ripple, shimmer, border trace, loading, and feedback states."
          motionPreset="tactilePress"
          surfaceVariant={surfaceVariant}
          defaultView={<Button variant="solid">Save Changes</Button>}
          variantsView={
            <div className="flex flex-wrap items-center gap-2.5">
              <Button variant="solid">Solid</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
              <Button size="sm">Small</Button>
              <Button size="lg">Large</Button>
            </div>
          }
          interactiveView={
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="solid"
                magnetic
                ripple
                trailingIcon={<ArrowRightIcon size={14} />}
                feedback={feedback}
                onClick={cycleFeedback}
              >
                {feedback === 'idle'
                  ? 'Deploy Release'
                  : feedback === 'loading'
                    ? 'Deploying'
                    : 'Deployed'}
              </Button>
              <Button variant="solid" effect="gradient">
                Animated Gradient
              </Button>
              <Button variant="solid" effect="shimmer">
                Shimmer
              </Button>
              <Button variant="outline" effect="borderTrace">
                Border Trace
              </Button>
            </div>
          }
          tsCode={`import { Button } from '@tessera-ui/components';\n\n<Button variant="solid" magnetic ripple feedback="idle" effect="shimmer">\n  Deploy Release\n</Button>`}
        />
      )}

      {matchesFilter(filterQuery, 'IconButton', 'square circle accessible icon trigger') && (
        <ComponentDocCard
          id="icon-button"
          name="IconButton"
          category="Basic"
          description="Accessible square or circular icon trigger requiring an explicit label."
          motionPreset="tactilePress"
          surfaceVariant={surfaceVariant}
          defaultView={
            <IconButton label="Search workspace">
              <SearchIcon size={16} />
            </IconButton>
          }
          variantsView={
            <div className="flex flex-wrap items-center gap-2.5">
              <IconButton label="Add" variant="solid" size="sm">
                <PlusIcon size={14} />
              </IconButton>
              <IconButton label="Soft" variant="soft" shape="circle">
                <SparkIcon size={16} />
              </IconButton>
              <IconButton label="Outline" variant="outline">
                <CommandIcon size={16} />
              </IconButton>
              <IconButton label="Delete" variant="danger" size="lg">
                <TrashIcon size={17} />
              </IconButton>
            </div>
          }
          interactiveView={
            <div className="flex items-center gap-3">
              <IconButton
                label="Trigger async sync"
                variant="solid"
                magnetic
                loading={iconLoading}
                onClick={() => {
                  setIconLoading(true);
                  window.setTimeout(() => setIconLoading(false), 900);
                }}
              >
                <CheckIcon size={16} />
              </IconButton>
              <Text role="caption">Click to preview loading spinner state</Text>
            </div>
          }
          tsCode={`import { IconButton } from '@tessera-ui/components';\n\n<IconButton label="Create item" variant="soft" shape="circle">\n  <PlusIcon size={16} />\n</IconButton>`}
        />
      )}

      {matchesFilter(filterQuery, 'Badge', 'status indicator soft solid outline') && (
        <ComponentDocCard
          id="badge"
          name="Badge"
          category="Basic"
          description="Semantic status token supporting soft, solid, and outline finishes with optional icons."
          surfaceVariant={surfaceVariant}
          defaultView={<Badge tone="accent">v2.4 Stable</Badge>}
          variantsView={
            <Stack gap="sm">
              <div className="flex flex-wrap gap-2">
                <Badge tone="neutral">Neutral</Badge>
                <Badge tone="accent">Accent</Badge>
                <Badge tone="success">Success</Badge>
                <Badge tone="warning">Warning</Badge>
                <Badge tone="danger">Danger</Badge>
                <Badge tone="info">Info</Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="solid" tone="accent">
                  Solid Accent
                </Badge>
                <Badge variant="outline" tone="success" icon={<CheckIcon size={12} />}>
                  Verified
                </Badge>
              </div>
            </Stack>
          }
          interactiveView={
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="soft" tone="info" size="sm">
                Beta
              </Badge>
              <Badge variant="solid" tone="success" icon={<CheckIcon size={12} />}>
                99.98% Uptime
              </Badge>
              <Badge variant="outline" tone="warning">
                Rate Limited
              </Badge>
            </div>
          }
          tsCode={`import { Badge } from '@tessera-ui/components';\n\n<Badge variant="outline" tone="success" icon={<CheckIcon size={12} />}>\n  Verified\n</Badge>`}
        />
      )}

      {matchesFilter(filterQuery, 'Avatar', 'initials status group overflow') && (
        <ComponentDocCard
          id="avatar"
          name="Avatar"
          category="Basic"
          description="User emblem with automatic initials fallback, status indicator, and overlapping AvatarGroup."
          surfaceVariant={surfaceVariant}
          defaultView={<Avatar name="Ada Lovelace" status="online" />}
          variantsView={
            <div className="flex flex-wrap items-center gap-3">
              <Avatar name="Grace Hopper" size="xs" status="online" />
              <Avatar name="Alan Turing" size="sm" shape="rounded" status="away" />
              <Avatar name="Linus Torvalds" size="md" status="busy" />
              <Avatar name="Margaret Hamilton" size="lg" shape="square" status="offline" />
            </div>
          }
          interactiveView={
            <div className="flex flex-wrap items-center justify-between gap-4">
              <AvatarGroup max={3} size="md">
                <Avatar name="Ada Lovelace" bordered />
                <Avatar name="Grace Hopper" bordered />
                <Avatar name="Alan Turing" bordered />
                <Avatar name="Katherine Johnson" bordered />
                <Avatar name="Tim Berners-Lee" bordered />
              </AvatarGroup>
              <Text role="caption">+2 overflow automatically computed</Text>
            </div>
          }
          tsCode={`import { Avatar, AvatarGroup } from '@tessera-ui/components';\n\n<AvatarGroup max={3}>\n  <Avatar name="Ada Lovelace" status="online" bordered />\n  <Avatar name="Grace Hopper" bordered />\n  <Avatar name="Alan Turing" bordered />\n  <Avatar name="Katherine Johnson" bordered />\n</AvatarGroup>`}
        />
      )}

      {matchesFilter(filterQuery, 'Separator', 'divider horizontal vertical labeled') && (
        <ComponentDocCard
          id="separator"
          name="Separator"
          category="Basic"
          description="Horizontal or vertical divider supporting solid, dashed, subtle, and labeled variants."
          surfaceVariant={surfaceVariant}
          defaultView={<Separator />}
          variantsView={
            <Stack gap="md">
              <Separator variant="solid" />
              <Separator variant="dashed" />
              <Separator label="Or continue with" />
            </Stack>
          }
          interactiveView={
            <div className="flex h-10 items-center gap-4">
              <Text size="sm">Overview</Text>
              <Separator orientation="vertical" decorative={false} />
              <Text size="sm">Metrics</Text>
              <Separator orientation="vertical" variant="dashed" decorative={false} />
              <Text size="sm">Audit Log</Text>
            </div>
          }
          tsCode={`import { Separator } from '@tessera-ui/components';\n\n<Separator label="Or continue with" />`}
        />
      )}

      {matchesFilter(filterQuery, 'Skeleton', 'loading placeholder shimmer pulse') && (
        <ComponentDocCard
          id="skeleton"
          name="Skeleton"
          category="Basic"
          description="Reduced-motion-safe content placeholders for text paragraphs, circles, and cards."
          surfaceVariant={surfaceVariant}
          defaultView={<Skeleton height={24} width="70%" />}
          variantsView={
            <Stack gap="sm">
              <Skeleton variant="rounded" animation="shimmer" height={18} />
              <Skeleton variant="text" animation="pulse" width="60%" />
              <SkeletonText lines={2} />
            </Stack>
          }
          interactiveView={
            <Stack gap="sm">
              <div className="flex items-center justify-between">
                <Text size="sm" tone="secondary">
                  Toggle resolved content state
                </Text>
                <Button size="sm" variant="outline" onClick={() => setSkeletonLoaded((s) => !s)}>
                  {skeletonLoaded ? 'Show Skeleton' : 'Simulate Loaded'}
                </Button>
              </div>
              {skeletonLoaded ? (
                <Card surface="muted">
                  <CardContent className="p-4">
                    <Heading level={4}>Cluster Health: Nominal</Heading>
                    <Text size="sm" tone="secondary" className="mt-1">
                      All 12 edge regions responded under 28ms.
                    </Text>
                  </CardContent>
                </Card>
              ) : (
                <SkeletonCard lines={2} />
              )}
            </Stack>
          }
          tsCode={`import { SkeletonCard } from '@tessera-ui/components';\n\n<SkeletonCard lines={3} />`}
        />
      )}

      {matchesFilter(filterQuery, 'Spinner', 'loading indicator ring dots bars') && (
        <ComponentDocCard
          id="spinner"
          name="Spinner"
          category="Basic"
          description="Accessible live status spinner in ring, bouncing dots, and bar equalizer styles."
          surfaceVariant={surfaceVariant}
          defaultView={<Spinner label="Loading workspace" />}
          variantsView={
            <div className="flex flex-wrap items-center gap-6">
              <Spinner variant="ring" size="sm" />
              <Spinner variant="ring" size="md" />
              <Spinner variant="ring" size="lg" />
              <Spinner variant="dots" size="md" />
              <Spinner variant="bars" size="md" />
            </div>
          }
          interactiveView={
            <div className="flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2">
                <Spinner variant="ring" size="sm" />
                <Text size="sm">Syncing tokens</Text>
              </div>
              <div className="flex items-center gap-2">
                <Spinner variant="dots" tone="muted" />
                <Text size="sm" tone="muted">
                  Awaiting worker
                </Text>
              </div>
            </div>
          }
          tsCode={`import { Spinner } from '@tessera-ui/components';\n\n<Spinner variant="bars" tone="accent" label="Processing" />`}
        />
      )}

      {matchesFilter(filterQuery, 'Progress', 'bar ring segmented indeterminate') && (
        <ComponentDocCard
          id="progress"
          name="Progress"
          category="Basic"
          description="Determinate and indeterminate progress indicators across bar, ring, and segmented tracks."
          surfaceVariant={surfaceVariant}
          defaultView={<Progress value={60} label="Upload" showValue />}
          variantsView={
            <Stack gap="md">
              <Progress variant="bar" value={78} tone="success" label="Build Cache" showValue />
              <Progress variant="segmented" value={60} segments={5} label="Onboarding" showValue />
              <div className="flex items-center gap-4">
                <Progress variant="ring" value={progressVal} showValue />
                <Progress variant="ring" indeterminate size="sm" />
              </div>
            </Stack>
          }
          interactiveView={
            <Stack gap="sm">
              <Progress value={progressVal} showValue label="Asset Bundle" />
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setProgressVal((v) => Math.max(0, v - 15))}
                >
                  -15%
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setProgressVal((v) => Math.min(100, v + 15))}
                >
                  +15%
                </Button>
              </div>
            </Stack>
          }
          tsCode={`import { Progress } from '@tessera-ui/components';\n\n<Progress variant="ring" value={72} showValue />`}
        />
      )}

      {matchesFilter(filterQuery, 'Tooltip', 'hover focus floating micro-label') && (
        <ComponentDocCard
          id="tooltip"
          name="Tooltip"
          category="Basic"
          description="Collision-aware floating micro-label anchored to interactive triggers."
          motionPreset="popoverOrigin"
          surfaceVariant={surfaceVariant}
          defaultView={
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm">
                    Hover or focus me
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Press K to open command palette</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          }
          variantsView={
            <TooltipProvider>
              <div className="flex flex-wrap gap-3">
                {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
                  <Tooltip key={side}>
                    <TooltipTrigger asChild>
                      <Button variant="outline" size="sm">
                        Side: {side}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side={side}>Positioned on {side}</TooltipContent>
                  </Tooltip>
                ))}
              </div>
            </TooltipProvider>
          }
          interactiveView={
            <TooltipProvider>
              <div className="flex items-center gap-3">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <IconButton label="Keyboard shortcut info" variant="soft">
                      <CommandIcon size={16} />
                    </IconButton>
                  </TooltipTrigger>
                  <TooltipContent>Open quick actions (⌘K)</TooltipContent>
                </Tooltip>
                <Text role="caption">Focus with Tab or hover trigger</Text>
              </div>
            </TooltipProvider>
          }
          tsCode={`import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '@tessera-ui/components';\n\n<TooltipProvider>\n  <Tooltip>\n    <TooltipTrigger asChild><Button>Inspect</Button></TooltipTrigger>\n    <TooltipContent>Keyboard shortcut: ⌘K</TooltipContent>\n  </Tooltip>\n</TooltipProvider>`}
        />
      )}

      {matchesFilter(filterQuery, 'Typography', 'text heading code numeric kbd blockquote') && (
        <ComponentDocCard
          id="typography"
          name="Typography"
          category="Basic"
          description="Editorial type hierarchy featuring Text, Heading, Code, tabular Numeric, Kbd, and Blockquote."
          surfaceVariant={surfaceVariant}
          defaultView={<Heading level={3}>Semantic Type Hierarchy</Heading>}
          variantsView={
            <Stack gap="sm">
              <Heading level={2} display>
                Display Headline
              </Heading>
              <Text tone="secondary">
                Body copy paired with <Code>inlineTokens</Code> and <Kbd>⌘K</Kbd>.
              </Text>
              <Numeric size="lg">$124,950.00</Numeric>
              <Blockquote author="Tessera Design System">
                Every contrast ratio is computed dynamically in perceptual OKLCH space.
              </Blockquote>
            </Stack>
          }
          interactiveView={
            <Stack gap="sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Heading level={3}>Quarterly Throughput</Heading>
                <Numeric size="md">1,482,091 req/s</Numeric>
              </div>
              <Blockquote author="Architecture Notes">
                Tabular figures prevent horizontal jitter across live telemetry counters.
              </Blockquote>
            </Stack>
          }
          tsCode={`import { Heading, Text, Code, Numeric, Kbd, Blockquote } from '@tessera-ui/components';\n\n<Numeric size="lg">1,482,091</Numeric>\n<Kbd>⌘K</Kbd>`}
        />
      )}

      {matchesFilter(filterQuery, 'Card', 'surface tilt spotlight borderGlow expandable') && (
        <ComponentDocCard
          id="card"
          name="Card"
          category="Basic"
          description="Composable surface container with glass/elevated modes, 3D tilt, spotlight, border glow, and expandable sections."
          motionPreset="smooth"
          surfaceVariant={surfaceVariant}
          defaultView={
            <Card>
              <CardHeader>
                <CardTitle>Default Card</CardTitle>
                <CardDescription>Balanced padding and hairline border.</CardDescription>
              </CardHeader>
              <CardContent>
                <Text size="sm">Structured content area.</Text>
              </CardContent>
            </Card>
          }
          variantsView={
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Card surface="elevated" hoverElevation>
                <CardHeader>
                  <CardTitle>Elevated</CardTitle>
                  <CardDescription>Lifts gently on pointer hover.</CardDescription>
                </CardHeader>
              </Card>
              <Card surface="muted">
                <CardHeader>
                  <CardTitle>Muted</CardTitle>
                  <CardDescription>Flat secondary grouping.</CardDescription>
                </CardHeader>
              </Card>
            </div>
          }
          interactiveView={
            <Card surface={surfaceVariant} tilt spotlight borderGlow>
              <CardHeader>
                <CardTitle>Interactive 3D Tilt &amp; Spotlight</CardTitle>
                <CardDescription>Move your pointer across this card surface.</CardDescription>
              </CardHeader>
              <CardExpandableContent expanded={cardExpanded}>
                <CardContent>
                  <Text size="sm" tone="secondary">
                    Additional deployment diagnostics expanded smoothly using grid-row transitions.
                  </Text>
                </CardContent>
              </CardExpandableContent>
              <CardFooter>
                <Button size="sm" variant="outline" onClick={() => setCardExpanded((e) => !e)}>
                  {cardExpanded ? 'Collapse Details' : 'Expand Details'}
                </Button>
              </CardFooter>
            </Card>
          }
          tsCode={`import { Card, CardHeader, CardTitle, CardContent } from '@tessera-ui/components';\n\n<Card tilt spotlight borderGlow>\n  <CardHeader><CardTitle>Interactive Surface</CardTitle></CardHeader>\n  <CardContent>Content</CardContent>\n</Card>`}
        />
      )}
    </div>
  );
}
