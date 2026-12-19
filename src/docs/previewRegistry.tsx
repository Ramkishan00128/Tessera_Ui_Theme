import type { ReactNode } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertTitle,
  AnimatedGradientBorder,
  AnimatedNav,
  AnimatedText,
  AreaChart,
  AspectRatio,
  Avatar,
  AvatarFallback,
  Badge,
  BarChart,
  Blockquote,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Calendar,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Code,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  ComparisonSlider,
  Container,
  DataTable,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DonutChart,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  EmptyState,
  ErrorState,
  FileManager,
  FileUpload,
  Flex,
  FormField,
  Grid,
  GridItem,
  HStack,
  Heading,
  IconButton,
  Input,
  InputOTP,
  InteractiveBackground,
  InteractiveGlassPanel,
  KanbanBoard,
  Kbd,
  Label,
  LineChart,
  LoadingState,
  MagneticButton,
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
  MetricCard,
  MorphingContainer,
  MultiSelect,
  NestedNavigation,
  Notification,
  Numeric,
  Pagination,
  ParticleCanvas,
  PasswordInput,
  PerspectiveCard,
  PerspectiveLayer,
  PieChart,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  RadioGroup,
  RadioGroupItem,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollArea,
  ScrollStorytelling,
  SearchInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Skeleton,
  SkeletonCard,
  SkeletonText,
  Slider,
  SortableList,
  Sparkline,
  Spinner,
  SplitView,
  SpotlightCard,
  Stack,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Textarea,
  Timeline,
  TimelineContent,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TreeView,
  VStack,
  Wizard,
  WizardContent,
  WizardFooter,
  WizardStep,
  WizardStepper,
} from '@tessera-ui/components';
import { InfoIcon, PlusIcon, SearchIcon, SparkIcon } from '@tessera-ui/icons';

export type PreviewControlDef =
  | {
      key: string;
      label: string;
      type: 'select';
      options: string[];
      defaultValue: string;
    }
  | {
      key: string;
      label: string;
      type: 'boolean';
      defaultValue: boolean;
    }
  | {
      key: string;
      label: string;
      type: 'text';
      defaultValue: string;
    };

export interface PreviewEntry {
  controls: PreviewControlDef[];
  render: (props: Record<string, string | boolean>) => ReactNode;
  buildCode: (props: Record<string, string | boolean>) => string;
}

const CHART_MONTHLY_DATA = [
  { month: 'Jan', revenue: 42, costs: 18 },
  { month: 'Feb', revenue: 54, costs: 22 },
  { month: 'Mar', revenue: 61, costs: 25 },
  { month: 'Apr', revenue: 78, costs: 29 },
  { month: 'May', revenue: 92, costs: 33 },
];

const CHART_SERIES = [
  { key: 'revenue', label: 'Revenue ($k)' },
  { key: 'costs', label: 'Costs ($k)' },
];

const PIE_DATA = [
  { id: 'components', label: 'Components', value: 48 },
  { id: 'themes', label: 'Themes', value: 17 },
  { id: 'motion', label: 'Motion', value: 12 },
  { id: 'blocks', label: 'Blocks & CLI', value: 23 },
];

const TABLE_ROWS = [
  { id: '1', pkg: '@tessera-ui/components', exports: 248, tier: 'UI' },
  { id: '2', pkg: '@tessera-ui/primitives', exports: 148, tier: 'Headless' },
  { id: '3', pkg: '@tessera-ui/themes', exports: 44, tier: 'Theming' },
  { id: '4', pkg: '@tessera-ui/motion', exports: 26, tier: 'Animation' },
];

const TREE_DATA = [
  {
    id: 'packages',
    label: 'packages',
    children: [
      { id: 'components', label: 'components' },
      { id: 'primitives', label: 'primitives' },
      { id: 'themes', label: 'themes' },
    ],
  },
  {
    id: 'registry',
    label: 'registry',
    children: [
      { id: 'core', label: 'components/' },
      { id: 'blocks', label: 'blocks/' },
    ],
  },
];

export const PREVIEW_REGISTRY: Record<string, PreviewEntry> = {
  button: {
    controls: [
      {
        key: 'variant',
        label: 'variant',
        type: 'select',
        options: ['solid', 'secondary', 'outline', 'ghost', 'danger'],
        defaultValue: 'solid',
      },
      {
        key: 'size',
        label: 'size',
        type: 'select',
        options: ['sm', 'md', 'lg'],
        defaultValue: 'md',
      },
      {
        key: 'effect',
        label: 'effect',
        type: 'select',
        options: ['none', 'shimmer', 'borderTrace', 'gradient'],
        defaultValue: 'none',
      },
      { key: 'loading', label: 'loading', type: 'boolean', defaultValue: false },
      { key: 'disabled', label: 'disabled', type: 'boolean', defaultValue: false },
      { key: 'ripple', label: 'ripple', type: 'boolean', defaultValue: false },
      { key: 'label', label: 'children', type: 'text', defaultValue: 'Deploy Release' },
    ],
    render: (p) => (
      <Button
        variant={p.variant as 'solid'}
        size={p.size as 'md'}
        effect={p.effect as 'none'}
        loading={Boolean(p.loading)}
        disabled={Boolean(p.disabled)}
        ripple={Boolean(p.ripple)}
      >
        {String(p.label)}
      </Button>
    ),
    buildCode: (p) =>
      `<Button variant="${p.variant}" size="${p.size}"${p.effect !== 'none' ? ` effect="${p.effect}"` : ''}${p.loading ? ' loading' : ''}${p.disabled ? ' disabled' : ''}${p.ripple ? ' ripple' : ''}>\n  ${p.label}\n</Button>`,
  },
  'icon-button': {
    controls: [
      {
        key: 'variant',
        label: 'variant',
        type: 'select',
        options: ['solid', 'secondary', 'outline', 'ghost', 'danger'],
        defaultValue: 'outline',
      },
      {
        key: 'size',
        label: 'size',
        type: 'select',
        options: ['sm', 'md', 'lg'],
        defaultValue: 'md',
      },
      { key: 'rounded', label: 'rounded', type: 'boolean', defaultValue: false },
      { key: 'disabled', label: 'disabled', type: 'boolean', defaultValue: false },
    ],
    render: (p) => (
      <IconButton
        label="Create workspace item"
        variant={p.variant as 'outline'}
        size={p.size as 'md'}
        shape={p.rounded ? 'circle' : 'square'}
        disabled={Boolean(p.disabled)}
      >
        <PlusIcon size={16} />
      </IconButton>
    ),
    buildCode: (p) =>
      `<IconButton label="Create workspace item" variant="${p.variant}" size="${p.size}" shape="${p.rounded ? 'circle' : 'square'}"${p.disabled ? ' disabled' : ''}><PlusIcon size={16} /></IconButton>`,
  },
  badge: {
    controls: [
      {
        key: 'variant',
        label: 'variant',
        type: 'select',
        options: ['soft', 'solid', 'outline'],
        defaultValue: 'soft',
      },
      {
        key: 'tone',
        label: 'tone',
        type: 'select',
        options: ['neutral', 'accent', 'success', 'warning', 'danger'],
        defaultValue: 'accent',
      },
      { key: 'size', label: 'size', type: 'select', options: ['sm', 'md'], defaultValue: 'md' },
      { key: 'label', label: 'children', type: 'text', defaultValue: 'v1.0.0 Stable' },
    ],
    render: (p) => (
      <Badge variant={p.variant as 'soft'} tone={p.tone as 'accent'} size={p.size as 'md'}>
        {String(p.label)}
      </Badge>
    ),
    buildCode: (p) =>
      `<Badge variant="${p.variant}" tone="${p.tone}" size="${p.size}">\n  ${p.label}\n</Badge>`,
  },
  avatar: {
    controls: [
      {
        key: 'size',
        label: 'size',
        type: 'select',
        options: ['xs', 'sm', 'md', 'lg', 'xl'],
        defaultValue: 'lg',
      },
      {
        key: 'shape',
        label: 'shape',
        type: 'select',
        options: ['circle', 'rounded', 'square'],
        defaultValue: 'circle',
      },
      {
        key: 'status',
        label: 'status',
        type: 'select',
        options: ['online', 'busy', 'away', 'offline'],
        defaultValue: 'online',
      },
      { key: 'name', label: 'name', type: 'text', defaultValue: 'Ada Lovelace' },
    ],
    render: (p) => (
      <Avatar
        size={p.size as 'lg'}
        shape={p.shape as 'circle'}
        status={p.status as 'online'}
        name={String(p.name)}
      >
        <AvatarFallback>{String(p.name).slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
    ),
    buildCode: (p) =>
      `<Avatar size="${p.size}" shape="${p.shape}" status="${p.status}" name="${p.name}">\n  <AvatarFallback>${String(p.name).slice(0, 2).toUpperCase()}</AvatarFallback>\n</Avatar>`,
  },
  separator: {
    controls: [
      {
        key: 'orientation',
        label: 'orientation',
        type: 'select',
        options: ['horizontal', 'vertical'],
        defaultValue: 'horizontal',
      },
      { key: 'label', label: 'label', type: 'text', defaultValue: 'OR' },
    ],
    render: (p) => (
      <div className="w-full max-w-sm">
        {p.orientation === 'vertical' ? (
          <HStack gap="md" align="center" className="h-10">
            <Text size="sm">Left</Text>
            <Separator orientation="vertical" />
            <Text size="sm">Right</Text>
          </HStack>
        ) : (
          <Separator label={String(p.label)} />
        )}
      </div>
    ),
    buildCode: (p) =>
      p.orientation === 'vertical'
        ? `<Separator orientation="vertical" />`
        : `<Separator label="${p.label}" />`,
  },
  skeleton: {
    controls: [
      {
        key: 'variant',
        label: 'preset',
        type: 'select',
        options: ['bar', 'text', 'card'],
        defaultValue: 'card',
      },
    ],
    render: (p) => (
      <div className="w-full max-w-sm">
        {p.variant === 'card' ? (
          <SkeletonCard />
        ) : p.variant === 'text' ? (
          <SkeletonText lines={3} />
        ) : (
          <Skeleton width="100%" height={24} />
        )}
      </div>
    ),
    buildCode: (p) =>
      p.variant === 'card'
        ? `<SkeletonCard />`
        : p.variant === 'text'
          ? `<SkeletonText lines={3} />`
          : `<Skeleton width="100%" height={24} />`,
  },
  spinner: {
    controls: [
      {
        key: 'variant',
        label: 'variant',
        type: 'select',
        options: ['ring', 'dots', 'bars'],
        defaultValue: 'ring',
      },
      {
        key: 'size',
        label: 'size',
        type: 'select',
        options: ['sm', 'md', 'lg'],
        defaultValue: 'md',
      },
    ],
    render: (p) => (
      <Spinner variant={p.variant as 'ring'} size={p.size as 'md'} label="Loading data" />
    ),
    buildCode: (p) => `<Spinner variant="${p.variant}" size="${p.size}" label="Loading data" />`,
  },
  progress: {
    controls: [
      {
        key: 'variant',
        label: 'variant',
        type: 'select',
        options: ['bar', 'ring', 'segmented'],
        defaultValue: 'bar',
      },
      {
        key: 'tone',
        label: 'tone',
        type: 'select',
        options: ['accent', 'success', 'warning', 'danger'],
        defaultValue: 'accent',
      },
      {
        key: 'size',
        label: 'size',
        type: 'select',
        options: ['sm', 'md', 'lg'],
        defaultValue: 'md',
      },
      { key: 'indeterminate', label: 'indeterminate', type: 'boolean', defaultValue: false },
    ],
    render: (p) => (
      <div className="w-full max-w-sm">
        <Progress
          value={68}
          variant={p.variant as 'bar'}
          tone={p.tone as 'accent'}
          size={p.size as 'md'}
          indeterminate={Boolean(p.indeterminate)}
          showValue
          label="Build completion"
        />
      </div>
    ),
    buildCode: (p) =>
      `<Progress value={68} variant="${p.variant}" tone="${p.tone}" size="${p.size}"${p.indeterminate ? ' indeterminate' : ''} showValue label="Build completion" />`,
  },
  tooltip: {
    controls: [],
    render: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline">Hover or focus trigger</Button>
        </TooltipTrigger>
        <TooltipContent>Floating UI positioned tooltip</TooltipContent>
      </Tooltip>
    ),
    buildCode: () => `<Button variant="outline">Hover trigger</Button>`,
  },
  typography: {
    controls: [
      {
        key: 'size',
        label: 'Heading size',
        type: 'select',
        options: ['md', 'lg', 'xl', '2xl'],
        defaultValue: 'xl',
      },
      {
        key: 'tone',
        label: 'Text tone',
        type: 'select',
        options: ['primary', 'secondary', 'muted'],
        defaultValue: 'secondary',
      },
    ],
    render: (p) => (
      <Stack gap="sm" className="max-w-md">
        <Heading level={3} size={p.size as 'xl'}>
          Editorial Typographic Scale
        </Heading>
        <Text tone={p.tone as 'secondary'}>
          Clean hierarchy pairing <Code>tabular-nums</Code> <Numeric>1,284.50</Numeric> with
          keyboard shortcuts <Kbd>⌘K</Kbd>.
        </Text>
        <Blockquote>
          Intentional geometry scales calmly from marketing heroes to dense consoles.
        </Blockquote>
      </Stack>
    ),
    buildCode: (p) =>
      `<Stack gap="sm">\n  <Heading level={3} size="${p.size}">Editorial Typographic Scale</Heading>\n  <Text tone="${p.tone}">Structured copy with <Code>tabular-nums</Code> and <Kbd>⌘K</Kbd>.</Text>\n</Stack>`,
  },
  card: {
    controls: [
      {
        key: 'variant',
        label: 'surface',
        type: 'select',
        options: ['default', 'elevated', 'glass'],
        defaultValue: 'default',
      },
      { key: 'interactive', label: 'hoverElevation', type: 'boolean', defaultValue: true },
      { key: 'spotlight', label: 'spotlight', type: 'boolean', defaultValue: false },
      { key: 'title', label: 'CardTitle', type: 'text', defaultValue: 'Tokenized Surface Card' },
    ],
    render: (p) => (
      <Card
        surface={p.variant as 'default'}
        hoverElevation={Boolean(p.interactive)}
        spotlight={Boolean(p.spotlight)}
        className="w-full max-w-sm"
      >
        <CardHeader>
          <CardTitle>{String(p.title)}</CardTitle>
          <CardDescription>Adapts automatically to all 17 built-in themes.</CardDescription>
        </CardHeader>
        <CardContent>
          <Text size="sm" tone="secondary">
            Supports hover elevation, cursor spotlight, border glow, and expandable drawers.
          </Text>
        </CardContent>
        <CardFooter>
          <Button size="sm" variant="outline">
            Inspect Specs
          </Button>
        </CardFooter>
      </Card>
    ),
    buildCode: (p) =>
      `<Card variant="${p.variant}"${p.interactive ? ' interactive' : ''}${p.spotlight ? ' spotlight' : ''}>\n  <CardHeader>\n    <CardTitle>${p.title}</CardTitle>\n    <CardDescription>Adapts automatically to all 17 built-in themes.</CardDescription>\n  </CardHeader>\n  <CardContent>\n    <Text size="sm" tone="secondary">Composable card body copy.</Text>\n  </CardContent>\n</Card>`,
  },
  input: {
    controls: [
      {
        key: 'variant',
        label: 'variant',
        type: 'select',
        options: ['outline', 'filled', 'underline'],
        defaultValue: 'outline',
      },
      {
        key: 'size',
        label: 'size',
        type: 'select',
        options: ['sm', 'md', 'lg'],
        defaultValue: 'md',
      },
      { key: 'clearable', label: 'clearable', type: 'boolean', defaultValue: true },
      { key: 'disabled', label: 'disabled', type: 'boolean', defaultValue: false },
    ],
    render: (p) => (
      <div className="w-full max-w-sm">
        <Input
          variant={p.variant as 'outline'}
          size={p.size as 'md'}
          clearable={Boolean(p.clearable)}
          disabled={Boolean(p.disabled)}
          placeholder="design-system@tessera.dev"
          defaultValue="workspace-prod"
        />
      </div>
    ),
    buildCode: (p) =>
      `<Input variant="${p.variant}" size="${p.size}"${p.clearable ? ' clearable' : ''}${p.disabled ? ' disabled' : ''} placeholder="design-system@tessera.dev" />`,
  },
  textarea: {
    controls: [
      { key: 'autoResize', label: 'autoResize', type: 'boolean', defaultValue: true },
      { key: 'disabled', label: 'disabled', type: 'boolean', defaultValue: false },
    ],
    render: (p) => (
      <div className="w-full max-w-sm">
        <Textarea
          autoResize={Boolean(p.autoResize)}
          disabled={Boolean(p.disabled)}
          maxLength={160}
          showCount
          placeholder="Release notes summary..."
        />
      </div>
    ),
    buildCode: (p) =>
      `<Textarea${p.autoResize ? ' autoResize' : ''}${p.disabled ? ' disabled' : ''} maxLength={160} showCount placeholder="Release notes summary..." />`,
  },
  label: {
    controls: [{ key: 'required', label: 'required', type: 'boolean', defaultValue: true }],
    render: (p) => <Label required={Boolean(p.required)}>Project Repository Name</Label>,
    buildCode: (p) => `<Label${p.required ? ' required' : ''}>Project Repository Name</Label>`,
  },
  checkbox: {
    controls: [
      { key: 'defaultChecked', label: 'defaultChecked', type: 'boolean', defaultValue: true },
      { key: 'disabled', label: 'disabled', type: 'boolean', defaultValue: false },
    ],
    render: (p) => (
      <Checkbox
        defaultChecked={Boolean(p.defaultChecked)}
        disabled={Boolean(p.disabled)}
        label="Enable strict WCAG contrast verification"
      />
    ),
    buildCode: (p) =>
      `<Checkbox${p.defaultChecked ? ' defaultChecked' : ''}${p.disabled ? ' disabled' : ''} label="Enable strict WCAG contrast verification" />`,
  },
  'radio-group': {
    controls: [
      {
        key: 'variant',
        label: 'variant',
        type: 'select',
        options: ['default', 'card', 'segmented'],
        defaultValue: 'card',
      },
    ],
    render: (p) => (
      <RadioGroup
        defaultValue="npm-hybrid"
        variant={p.variant as 'card'}
        className="w-full max-w-sm"
      >
        <RadioGroupItem
          value="npm-hybrid"
          label="NPM Hybrid"
          description="Install compiled packages + selective source."
        />
        <RadioGroupItem
          value="copy-source"
          label="Copy Source"
          description="Own component files directly inside src/."
        />
      </RadioGroup>
    ),
    buildCode: () => `<Badge tone="accent">RadioGroup defaultValue="npm-hybrid"</Badge>`,
  },
  switch: {
    controls: [
      { key: 'defaultChecked', label: 'defaultChecked', type: 'boolean', defaultValue: true },
      { key: 'disabled', label: 'disabled', type: 'boolean', defaultValue: false },
    ],
    render: (p) => (
      <Switch
        defaultChecked={Boolean(p.defaultChecked)}
        disabled={Boolean(p.disabled)}
        label="Respect reduced motion"
        description="Honors prefers-reduced-motion media query."
      />
    ),
    buildCode: (p) =>
      `<Switch${p.defaultChecked ? ' defaultChecked' : ''}${p.disabled ? ' disabled' : ''} label="Respect reduced motion" />`,
  },
  select: {
    controls: [],
    render: () => (
      <div className="w-full max-w-xs">
        <Select defaultValue="modern-light">
          <SelectTrigger aria-label="Theme selection">
            <SelectValue placeholder="Choose a theme" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="modern-light">Modern Light</SelectItem>
            <SelectItem value="midnight">Midnight</SelectItem>
            <SelectItem value="aurora">Aurora</SelectItem>
          </SelectContent>
        </Select>
      </div>
    ),
    buildCode: () => `<Badge tone="neutral">Select active theme: modern-light</Badge>`,
  },
  'search-input': {
    controls: [{ key: 'loading', label: 'loading', type: 'boolean', defaultValue: false }],
    render: (p) => (
      <div className="w-full max-w-sm">
        <SearchInput
          loading={Boolean(p.loading)}
          shortcut="⌘K"
          placeholder="Search 113 registry entries..."
        />
      </div>
    ),
    buildCode: (p) =>
      `<SearchInput${p.loading ? ' loading' : ''} shortcut="⌘K" placeholder="Search 113 registry entries..." />`,
  },
  'password-input': {
    controls: [{ key: 'showStrength', label: 'showStrength', type: 'boolean', defaultValue: true }],
    render: (p) => (
      <div className="w-full max-w-sm">
        <PasswordInput
          showStrength={Boolean(p.showStrength)}
          defaultValue="Tessera#2026"
          aria-label="API token secret"
        />
      </div>
    ),
    buildCode: (p) =>
      `<PasswordInput${p.showStrength ? ' showStrength' : ''} defaultValue="Tessera#2026" />`,
  },
  'input-otp': {
    controls: [{ key: 'disabled', label: 'disabled', type: 'boolean', defaultValue: false }],
    render: (p) => <InputOTP length={6} disabled={Boolean(p.disabled)} defaultValue="482910" />,
    buildCode: () => `<Badge tone="accent">OTP Input 482910</Badge>`,
  },
  slider: {
    controls: [
      { key: 'showValue', label: 'showValue', type: 'boolean', defaultValue: true },
      { key: 'disabled', label: 'disabled', type: 'boolean', defaultValue: false },
    ],
    render: (p) => (
      <div className="w-full max-w-sm">
        <Slider
          min={0}
          max={100}
          defaultValue={[45]}
          showValue={Boolean(p.showValue)}
          disabled={Boolean(p.disabled)}
          aria-label="Spring stiffness"
        />
      </div>
    ),
    buildCode: (p) =>
      `<Slider min={0} max={100} defaultValue={[45]}${p.showValue ? ' showValue' : ''}${p.disabled ? ' disabled' : ''} aria-label="Spring stiffness" />`,
  },
  'date-picker': {
    controls: [],
    render: () => <Calendar className="max-w-xs" />,
    buildCode: () => `<Badge tone="info">Calendar & DatePicker</Badge>`,
  },
  'form-field': {
    controls: [{ key: 'error', label: 'error', type: 'text', defaultValue: '' }],
    render: (p) => (
      <div className="w-full max-w-sm">
        <FormField
          label="Package Scope"
          description="Published to npm under @tessera-ui."
          error={String(p.error) || undefined}
          required
        >
          <Input placeholder="@tessera-ui/components" />
        </FormField>
      </div>
    ),
    buildCode: (p) =>
      `<Label required>Package Scope</Label>\n<Input placeholder="@tessera-ui/components"${p.error ? ' aria-invalid="true"' : ''} />`,
  },
  'file-upload': {
    controls: [],
    render: () => (
      <div className="w-full max-w-md">
        <FileUpload accept=".json,.css" />
      </div>
    ),
    buildCode: () => `<Badge tone="accent">FileUpload dropzone ready</Badge>`,
  },
  tabs: {
    controls: [
      {
        key: 'variant',
        label: 'indicatorVariant',
        type: 'select',
        options: ['pill', 'underline'],
        defaultValue: 'pill',
      },
    ],
    render: (p) => (
      <Tabs defaultValue="tokens" className="w-full max-w-md">
        <TabsList indicatorVariant={p.variant as 'pill'}>
          <TabsTrigger value="tokens">Tokens</TabsTrigger>
          <TabsTrigger value="themes">Themes</TabsTrigger>
          <TabsTrigger value="motion">Motion</TabsTrigger>
        </TabsList>
        <TabsContent value="tokens">
          OKLCH CSS custom properties generated at build time.
        </TabsContent>
        <TabsContent value="themes">
          17 verified light, dark, and high-contrast presets.
        </TabsContent>
        <TabsContent value="motion">
          Zero-dependency spring keyframes plus optional physics.
        </TabsContent>
      </Tabs>
    ),
    buildCode: (p) =>
      `<Tabs defaultValue="tokens">\n  <TabsList indicatorVariant="${p.variant}">\n    <TabsTrigger value="tokens">Tokens</TabsTrigger>\n    <TabsTrigger value="themes">Themes</TabsTrigger>\n  </TabsList>\n  <TabsContent value="tokens">OKLCH CSS custom properties.</TabsContent>\n  <TabsContent value="themes">17 verified presets.</TabsContent>\n</Tabs>`,
  },
  breadcrumb: {
    controls: [],
    render: () => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#docs">Docs</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#components">Components</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ),
    buildCode: () => `<Badge>Docs / Components / Breadcrumb</Badge>`,
  },
  pagination: {
    controls: [
      {
        key: 'variant',
        label: 'variant',
        type: 'select',
        options: ['outline', 'minimal', 'compact'],
        defaultValue: 'outline',
      },
    ],
    render: (p) => (
      <Pagination
        totalPages={12}
        page={3}
        onPageChange={() => {}}
        variant={p.variant as 'outline'}
      />
    ),
    buildCode: () => `<Badge>Pagination Page 3 of 12</Badge>`,
  },
  menubar: {
    controls: [],
    render: () => (
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>New Theme</MenubarItem>
            <MenubarItem>Export Tokens</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Toggle Dark Mode</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    ),
    buildCode: () => `<Badge>Menubar ready</Badge>`,
  },
  'command-palette': {
    controls: [],
    render: () => (
      <div className="w-full max-w-md rounded-[var(--ts-radius-lg)] border border-[var(--ts-border-subtle)]">
        <Command>
          <CommandInput placeholder="Filter registry commands..." />
          <CommandList>
            <CommandEmpty>No matches.</CommandEmpty>
            <CommandGroup heading="Actions">
              <CommandItem value="init-config">Initialize tessera.config.json</CommandItem>
              <CommandItem value="inspect-dag">Inspect button dependency DAG</CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </div>
    ),
    buildCode: () => `<Input placeholder="Filter registry commands..." />`,
  },
  'dropdown-menu': {
    controls: [],
    render: () => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">Open Menu</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Copy CLI Command</DropdownMenuItem>
          <DropdownMenuItem>View Source File</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
    buildCode: () => `<Button variant="outline">Open Menu</Button>`,
  },
  dialog: {
    controls: [],
    render: () => (
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="solid">Open Dialog</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Publish Component Package</DialogTitle>
            <DialogDescription>
              All 15 workspace packages pass typecheck, publint, and vitest checks.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button variant="solid">Confirm</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    ),
    buildCode: () => `<Button variant="solid">Open Dialog</Button>`,
  },
  'alert-dialog': {
    controls: [],
    render: () => (
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="danger">Revoke Token</Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revoke Registry Publish Token?</AlertDialogTitle>
            <AlertDialogDescription>
              Automated release jobs using this token will stop immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button variant="outline">Cancel</Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button variant="danger">Revoke</Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ),
    buildCode: () => `<Button variant="danger">Revoke Token</Button>`,
  },
  drawer: {
    controls: [
      {
        key: 'side',
        label: 'side',
        type: 'select',
        options: ['right', 'left', 'bottom'],
        defaultValue: 'right',
      },
    ],
    render: (p) => (
      <Drawer>
        <DrawerTrigger asChild>
          <Button variant="outline">Open Drawer ({String(p.side)})</Button>
        </DrawerTrigger>
        <DrawerContent side={p.side as 'right'}>
          <DrawerHeader>
            <DrawerTitle>Inspector Panel</DrawerTitle>
            <DrawerDescription>Token & dependency graph summary.</DrawerDescription>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>
    ),
    buildCode: () => `<Button variant="outline">Open Drawer</Button>`,
  },
  popover: {
    controls: [],
    render: () => (
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline">Open Popover</Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-3">
          <Text size="sm" weight="medium">
            Quick Settings
          </Text>
          <Text size="xs" tone="muted">
            Positioned automatically via Floating UI.
          </Text>
        </PopoverContent>
      </Popover>
    ),
    buildCode: () => `<Button variant="outline">Open Popover</Button>`,
  },
  notification: {
    controls: [
      {
        key: 'tone',
        label: 'tone',
        type: 'select',
        options: ['info', 'success', 'warning', 'danger'],
        defaultValue: 'success',
      },
    ],
    render: (p) => (
      <div className="w-full max-w-md">
        <Notification
          title="Registry manifest built"
          description="113 catalog entries verified cleanly."
          timestamp="2m ago"
          unread
          tone={p.tone as 'success'}
          avatar={<InfoIcon size={16} />}
        />
      </div>
    ),
    buildCode: () =>
      `<Alert tone="success"><AlertTitle>Registry manifest built</AlertTitle></Alert>`,
  },
  alert: {
    controls: [
      {
        key: 'tone',
        label: 'tone',
        type: 'select',
        options: ['info', 'success', 'warning', 'danger', 'neutral'],
        defaultValue: 'info',
      },
      {
        key: 'variant',
        label: 'variant',
        type: 'select',
        options: ['subtle', 'outline', 'solid'],
        defaultValue: 'subtle',
      },
      { key: 'dismissible', label: 'dismissible', type: 'boolean', defaultValue: false },
    ],
    render: (p) => (
      <div className="w-full max-w-lg">
        <Alert
          tone={p.tone as 'info'}
          variant={p.variant as 'subtle'}
          dismissible={Boolean(p.dismissible)}
        >
          <AlertTitle>Schema v2.0.0 Active</AlertTitle>
          <AlertDescription>
            All registry manifests include SHA-256 integrity digests and React 19 metadata.
          </AlertDescription>
        </Alert>
      </div>
    ),
    buildCode: (p) =>
      `<Alert tone="${p.tone}" variant="${p.variant}"${p.dismissible ? ' dismissible' : ''}>\n  <AlertTitle>Schema v2.0.0 Active</AlertTitle>\n  <AlertDescription>All registry manifests include SHA-256 digests.</AlertDescription>\n</Alert>`,
  },
  'empty-state': {
    controls: [],
    render: () => (
      <EmptyState
        icon={<SearchIcon size={20} />}
        title="No components matched"
        description="Try clearing your category filter or searching by export name."
        action={<Button size="sm">Reset Filters</Button>}
      />
    ),
    buildCode: () =>
      `<EmptyState title="No components matched" description="Try clearing your category filter." />`,
  },
  'loading-state': {
    controls: [
      {
        key: 'mode',
        label: 'variant',
        type: 'select',
        options: ['spinner', 'skeleton'],
        defaultValue: 'spinner',
      },
    ],
    render: (p) => (
      <div className="w-full max-w-md">
        <LoadingState
          mode={p.mode as 'spinner'}
          title="Resolving registry dependencies..."
          description="Verifying checksums across transitive modules."
        />
      </div>
    ),
    buildCode: (p) =>
      `<LoadingState mode="${p.mode}" title="Resolving registry dependencies..." />`,
  },
  'error-state': {
    controls: [],
    render: () => (
      <div className="w-full max-w-md">
        <ErrorState
          code="ERR_CHECKSUM"
          title="Integrity check failed"
          description="Local file modified relative to .tessera/lock.json."
          details="sha256 mismatch at src/components/ui/button.tsx"
        />
      </div>
    ),
    buildCode: () =>
      `<ErrorState code="ERR_CHECKSUM" title="Integrity check failed" description="Local file modified." />`,
  },
  container: {
    controls: [],
    render: () => (
      <Container
        size="md"
        className="rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)] p-4"
      >
        <Text size="sm">Centered responsive Container surface</Text>
      </Container>
    ),
    buildCode: () =>
      `<Container size="md">\n  <Text>Centered responsive surface</Text>\n</Container>`,
  },
  stack: {
    controls: [
      {
        key: 'direction',
        label: 'direction',
        type: 'select',
        options: ['horizontal', 'vertical'],
        defaultValue: 'horizontal',
      },
      { key: 'gap', label: 'gap', type: 'select', options: ['sm', 'md', 'lg'], defaultValue: 'md' },
    ],
    render: (p) => (
      <Stack direction={p.direction as 'horizontal'} gap={p.gap as 'md'}>
        <Badge tone="accent">Alpha</Badge>
        <Badge tone="success">Beta</Badge>
        <Badge tone="neutral">Stable</Badge>
      </Stack>
    ),
    buildCode: (p) =>
      `<Stack direction="${p.direction}" gap="${p.gap}">\n  <Badge tone="accent">Alpha</Badge>\n  <Badge tone="success">Beta</Badge>\n  <Badge tone="neutral">Stable</Badge>\n</Stack>`,
  },
  grid: {
    controls: [],
    render: () => (
      <Grid columns={3} gap="md" className="w-full max-w-lg">
        <GridItem className="rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)] p-3">
          Cell 1
        </GridItem>
        <GridItem className="rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)] p-3">
          Cell 2
        </GridItem>
        <GridItem className="rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)] p-3">
          Cell 3
        </GridItem>
      </Grid>
    ),
    buildCode: () =>
      `<Grid columns={3} gap="md">\n  <GridItem>Cell 1</GridItem>\n  <GridItem>Cell 2</GridItem>\n  <GridItem>Cell 3</GridItem>\n</Grid>`,
  },
  flex: {
    controls: [],
    render: () => (
      <Flex
        gap="md"
        align="center"
        justify="between"
        className="w-full max-w-md rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)] p-3"
      >
        <Badge tone="accent">Status</Badge>
        <Text size="sm">Flex row with justify=&quot;between&quot;</Text>
      </Flex>
    ),
    buildCode: () =>
      `<Flex gap="md" align="center" justify="between">\n  <Badge tone="accent">Status</Badge>\n  <Text size="sm">Aligned cleanly</Text>\n</Flex>`,
  },
  'aspect-ratio': {
    controls: [],
    render: () => (
      <div className="w-64">
        <AspectRatio
          ratio={16 / 9}
          className="flex items-center justify-center rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-elevated)]"
        >
          <Text size="xs" tone="muted">
            16:9 Ratio Frame
          </Text>
        </AspectRatio>
      </div>
    ),
    buildCode: () => `<Badge>16:9 AspectRatio Frame</Badge>`,
  },
  'resizable-panels': {
    controls: [],
    render: () => (
      <div className="h-36 w-full max-w-lg overflow-hidden rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)]">
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel defaultSize={40} className="p-3">
            <Text size="xs">Left Panel</Text>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={60} className="p-3">
            <Text size="xs">Right Panel</Text>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    ),
    buildCode: () => `<Badge>ResizablePanelGroup</Badge>`,
  },
  'scroll-area': {
    controls: [],
    render: () => (
      <ScrollArea className="h-32 w-full max-w-sm rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)] p-3">
        <VStack gap="xs">
          {Array.from({ length: 8 }).map((_, i) => (
            <Text key={i} size="xs">
              Token Row #{i + 1} · --ts-surface-{i + 1}
            </Text>
          ))}
        </VStack>
      </ScrollArea>
    ),
    buildCode: () => `<Badge>ScrollArea 128px viewport</Badge>`,
  },
  collapsible: {
    controls: [],
    render: () => (
      <Collapsible
        defaultOpen
        className="w-full max-w-sm rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)] p-3"
      >
        <CollapsibleTrigger>Toggle Package Details</CollapsibleTrigger>
        <CollapsibleContent className="pt-2">
          <Text size="xs" tone="secondary">
            Zero-runtime CSS grid row transition with reduced-motion fallback.
          </Text>
        </CollapsibleContent>
      </Collapsible>
    ),
    buildCode: () => `<Badge>Collapsible Disclosure</Badge>`,
  },
  accordion: {
    controls: [
      {
        key: 'variant',
        label: 'variant',
        type: 'select',
        options: ['bordered', 'separated', 'flush'],
        defaultValue: 'bordered',
      },
    ],
    render: (p) => (
      <Accordion
        type="single"
        defaultValue="item-1"
        variant={p.variant as 'bordered'}
        className="w-full max-w-md"
      >
        <AccordionItem value="item-1">
          <AccordionTrigger>How are tokens structured?</AccordionTrigger>
          <AccordionContent>
            OKLCH primitives compile to Tailwind v4 and standalone CSS custom properties.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-2">
          <AccordionTrigger>Is TypeScript required?</AccordionTrigger>
          <AccordionContent>
            No. Every package ships clean ESM modules usable in plain JavaScript.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
    buildCode: (p) =>
      `<Accordion type="single" variant="${p.variant}">\n  <AccordionItem value="a">\n    <AccordionTrigger>How are tokens structured?</AccordionTrigger>\n    <AccordionContent>OKLCH CSS variables.</AccordionContent>\n  </AccordionItem>\n</Accordion>`,
  },
  'data-table': {
    controls: [],
    render: () => (
      <div className="w-full">
        <DataTable
          data={TABLE_ROWS}
          columns={[
            { id: 'pkg', header: 'Package', accessorKey: 'pkg', sortable: true },
            { id: 'tier', header: 'Layer', accessorKey: 'tier', sortable: true },
            {
              id: 'exports',
              header: 'Exports',
              accessorKey: 'exports',
              numeric: true,
              sortable: true,
            },
          ]}
        />
      </div>
    ),
    buildCode: () => `<Badge tone="accent">DataTable (sorting & filtering enabled)</Badge>`,
  },
  'tree-view': {
    controls: [],
    render: () => (
      <div className="w-full max-w-sm">
        <TreeView nodes={TREE_DATA} defaultExpandedIds={['packages']} />
      </div>
    ),
    buildCode: () => `<Badge>TreeView Monorepo Explorer</Badge>`,
  },
  'drag-and-drop': {
    controls: [],
    render: () => (
      <div className="w-full max-w-sm">
        <SortableList
          items={[
            { id: '1', label: '1. Tokens Layer' },
            { id: '2', label: '2. Primitives Layer' },
            { id: '3', label: '3. Styled Components' },
          ]}
          onReorder={() => {}}
          renderItem={(item) => <span>{item.label}</span>}
        />
      </div>
    ),
    buildCode: () => `<Badge>SortableList keyboard & pointer DnD</Badge>`,
  },
  'kanban-board': {
    controls: [],
    render: () => (
      <div className="w-full">
        <KanbanBoard
          columns={[
            {
              id: 'todo',
              title: 'Queued',
              wipLimit: 3,
              items: [{ id: 'c1', title: 'Publish v1.0.0 tarballs', tag: 'release' }],
            },
            {
              id: 'done',
              title: 'Verified',
              items: [{ id: 'c2', title: 'Generate 113 registry manifests', tag: 'registry' }],
            },
          ]}
        />
      </div>
    ),
    buildCode: () => `<Badge>KanbanBoard (2 lanes)</Badge>`,
  },
  'multi-step-wizard': {
    controls: [],
    render: () => (
      <div className="w-full max-w-lg">
        <Wizard
          steps={[
            { id: 'detect', title: 'Detect' },
            { id: 'theme', title: 'Theme' },
            { id: 'install', title: 'Install' },
          ]}
        >
          <WizardStepper />
          <WizardContent>
            <WizardStep stepId="detect">Detecting React 19 & Vite configuration.</WizardStep>
            <WizardStep stepId="theme">Applying modern-light OKLCH tokens.</WizardStep>
            <WizardStep stepId="install">Writing lockfile checksums.</WizardStep>
          </WizardContent>
          <WizardFooter />
        </Wizard>
      </div>
    ),
    buildCode: () => `<Badge>MultiStepWizard</Badge>`,
  },
  timeline: {
    controls: [
      {
        key: 'orientation',
        label: 'orientation',
        type: 'select',
        options: ['vertical', 'horizontal'],
        defaultValue: 'vertical',
      },
    ],
    render: (p) => (
      <Timeline orientation={p.orientation as 'vertical'}>
        <TimelineItem tone="success">
          <TimelineMarker />
          <TimelineTime>v0.1.0</TimelineTime>
          <TimelineContent title="Monorepo & OKLCH Tokens" />
        </TimelineItem>
        <TimelineItem tone="accent">
          <TimelineMarker />
          <TimelineTime>v1.0.0</TimelineTime>
          <TimelineContent title="113-Item Registry & Documentation" />
        </TimelineItem>
      </Timeline>
    ),
    buildCode: () => `<Badge>Timeline Events</Badge>`,
  },
  'file-manager': {
    controls: [],
    render: () => (
      <div className="w-full">
        <FileManager
          entries={[
            {
              id: 'f1',
              name: 'tokens.css',
              type: 'file',
              parentId: null,
              sizeBytes: 4820,
              updatedAt: '2026-12-17',
            },
            {
              id: 'f2',
              name: 'components',
              type: 'folder',
              parentId: null,
              updatedAt: '2026-12-17',
            },
          ]}
        />
      </div>
    ),
    buildCode: () => `<Badge>FileManager Browser</Badge>`,
  },
  'multi-select': {
    controls: [],
    render: () => (
      <div className="w-full max-w-sm">
        <MultiSelect
          options={[
            { value: 'button', label: 'Button' },
            { value: 'card', label: 'Card' },
            { value: 'data-table', label: 'DataTable' },
          ]}
          defaultValue={['button', 'card']}
          placeholder="Select components..."
        />
      </div>
    ),
    buildCode: () => `<Badge>MultiSelect Chips</Badge>`,
  },
  'nested-navigation': {
    controls: [],
    render: () => (
      <div className="w-full max-w-xs">
        <NestedNavigation
          defaultActiveId="button"
          items={[
            {
              id: 'core',
              label: 'Core',
              children: [
                { id: 'button', label: 'Button' },
                { id: 'badge', label: 'Badge' },
              ],
            },
          ]}
        />
      </div>
    ),
    buildCode: () => `<Badge>NestedNavigation</Badge>`,
  },
  'split-view': {
    controls: [],
    render: () => (
      <div className="h-36 w-full max-w-lg overflow-hidden rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)]">
        <SplitView
          primary={<div className="p-3 text-xs">Primary Navigation Pane</div>}
          secondary={<div className="p-3 text-xs">Secondary Inspector Pane</div>}
        />
      </div>
    ),
    buildCode: () => `<Badge>SplitView Master-Detail</Badge>`,
  },
  'comparison-slider': {
    controls: [
      {
        key: 'orientation',
        label: 'orientation',
        type: 'select',
        options: ['horizontal', 'vertical'],
        defaultValue: 'horizontal',
      },
    ],
    render: (p) => (
      <div className="h-40 w-full max-w-md">
        <ComparisonSlider
          orientation={p.orientation as 'horizontal'}
          before={
            <div className="flex h-full w-full items-center justify-center bg-[var(--ts-bg-elevated)] p-4 text-xs">
              Light Surface Tokens
            </div>
          }
          after={
            <div className="flex h-full w-full items-center justify-center bg-[var(--ts-accent-soft)] p-4 text-xs font-medium">
              High Contrast Tokens
            </div>
          }
        />
      </div>
    ),
    buildCode: () => `<Badge>ComparisonSlider</Badge>`,
  },
  'line-chart': {
    controls: [],
    render: () => (
      <div className="w-full">
        <LineChart
          title="Package Adoption"
          data={CHART_MONTHLY_DATA}
          categoryKey="month"
          series={CHART_SERIES}
          height={200}
        />
      </div>
    ),
    buildCode: () =>
      `<LineChart title="Package Adoption" categoryKey="month" data={[{"month":"Jan","revenue":42},{"month":"Feb","revenue":64},{"month":"Mar","revenue":92}]} series={[{"key":"revenue","label":"Revenue"}]} height={190} />`,
  },
  'area-chart': {
    controls: [],
    render: () => (
      <div className="w-full">
        <AreaChart
          title="Token Coverage"
          data={CHART_MONTHLY_DATA}
          categoryKey="month"
          series={CHART_SERIES}
          height={200}
        />
      </div>
    ),
    buildCode: () =>
      `<AreaChart title="Token Coverage" categoryKey="month" data={[{"month":"Jan","revenue":42},{"month":"Feb","revenue":64},{"month":"Mar","revenue":92}]} series={[{"key":"revenue","label":"Coverage"}]} height={190} />`,
  },
  'bar-chart': {
    controls: [{ key: 'stacked', label: 'stacked', type: 'boolean', defaultValue: false }],
    render: (p) => (
      <div className="w-full">
        <BarChart
          title="Monthly Throughput"
          data={CHART_MONTHLY_DATA}
          categoryKey="month"
          series={CHART_SERIES}
          stacked={Boolean(p.stacked)}
          height={200}
        />
      </div>
    ),
    buildCode: (p) =>
      `<BarChart title="Monthly Throughput" categoryKey="month"${p.stacked ? ' stacked' : ''} data={[{"month":"Jan","revenue":42,"costs":18},{"month":"Feb","revenue":54,"costs":22},{"month":"Mar","revenue":78,"costs":29}]} series={[{"key":"revenue","label":"Revenue"},{"key":"costs","label":"Costs"}]} height={190} />`,
  },
  'pie-donut-chart': {
    controls: [
      {
        key: 'mode',
        label: 'variant',
        type: 'select',
        options: ['donut', 'pie'],
        defaultValue: 'donut',
      },
    ],
    render: (p) => (
      <div className="w-full max-w-md">
        {p.mode === 'pie' ? (
          <PieChart title="Registry Breakdown" data={PIE_DATA} />
        ) : (
          <DonutChart
            title="Registry Breakdown"
            data={PIE_DATA}
            centerValue="113"
            centerLabel="Items"
          />
        )}
      </div>
    ),
    buildCode: (p) =>
      p.mode === 'pie'
        ? `<PieChart title="Registry Breakdown" data={[{"id":"components","label":"Components","value":48},{"id":"themes","label":"Themes","value":17},{"id":"blocks","label":"Blocks","value":23}]} />`
        : `<DonutChart title="Registry Breakdown" centerValue="113" centerLabel="Items" data={[{"id":"components","label":"Components","value":48},{"id":"themes","label":"Themes","value":17},{"id":"blocks","label":"Blocks","value":23}]} />`,
  },
  sparkline: {
    controls: [
      {
        key: 'variant',
        label: 'variant',
        type: 'select',
        options: ['line', 'area', 'bar'],
        defaultValue: 'area',
      },
    ],
    render: (p) => (
      <Sparkline
        data={[18, 24, 21, 32, 39, 44, 58]}
        variant={p.variant as 'area'}
        height={44}
        width={180}
      />
    ),
    buildCode: (p) =>
      `<Sparkline data={[18, 24, 21, 32, 39, 44, 58]} variant="${p.variant}" height={44} width={180} />`,
  },
  'metric-card': {
    controls: [
      {
        key: 'deltaTone',
        label: 'deltaTone',
        type: 'select',
        options: ['positive', 'negative', 'neutral'],
        defaultValue: 'positive',
      },
    ],
    render: (p) => (
      <div className="w-full max-w-xs">
        <MetricCard
          label="Exported API Symbols"
          value="1,083"
          delta="+14.2%"
          deltaTone={p.deltaTone as 'positive'}
          deltaPeriod="across 15 packages"
          sparkline={[420, 510, 680, 845, 1083]}
        />
      </div>
    ),
    buildCode: (p) =>
      `<MetricCard label="Exported API Symbols" value="1,083" delta="+14.2%" deltaTone="${p.deltaTone}" deltaPeriod="across 15 packages" sparkline={[420, 510, 680, 845, 1083]} />`,
  },
  'spotlight-card': {
    controls: [],
    render: () => (
      <SpotlightCard className="w-full max-w-sm p-5">
        <Heading level={4} size="md" className="mb-1">
          Pointer Spotlight Surface
        </Heading>
        <Text size="sm" tone="secondary">
          Move cursor across the surface to illuminate radial CSS variables.
        </Text>
      </SpotlightCard>
    ),
    buildCode: () =>
      `<SpotlightCard className="p-5">\n  <Heading level={4} size="md">Pointer Spotlight Surface</Heading>\n  <Text size="sm" tone="secondary">Cursor-reactive glow using CSS tokens.</Text>\n</SpotlightCard>`,
  },
  'magnetic-button': {
    controls: [],
    render: () => (
      <MagneticButton variant="primary">
        <SparkIcon size={14} />
        <span>Hover Magnetic Pull</span>
      </MagneticButton>
    ),
    buildCode: () =>
      `<MagneticButton variant="primary">\n  <SparkIcon size={14} />\n  <span>Hover Magnetic Pull</span>\n</MagneticButton>`,
  },
  'animated-gradient-border': {
    controls: [],
    render: () => (
      <AnimatedGradientBorder className="max-w-sm p-5">
        <Text size="sm" weight="medium">
          Animated Gradient Perimeter
        </Text>
      </AnimatedGradientBorder>
    ),
    buildCode: () =>
      `<AnimatedGradientBorder className="p-5">\n  <Text size="sm">Animated Gradient Perimeter</Text>\n</AnimatedGradientBorder>`,
  },
  'interactive-glass-panel': {
    controls: [],
    render: () => (
      <InteractiveGlassPanel className="max-w-sm p-5">
        <Text size="sm" weight="medium">
          Frosted Specular Glass Panel
        </Text>
      </InteractiveGlassPanel>
    ),
    buildCode: () =>
      `<InteractiveGlassPanel className="p-5">\n  <Text size="sm">Frosted Specular Glass Panel</Text>\n</InteractiveGlassPanel>`,
  },
  'morphing-container': {
    controls: [],
    render: () => (
      <MorphingContainer stateKey="demo" shape="card" className="max-w-sm p-4">
        <Text size="sm">Layout-animated container powered by Motion</Text>
      </MorphingContainer>
    ),
    buildCode: () => `<Badge>MorphingContainer</Badge>`,
  },
  'animated-text': {
    controls: [
      {
        key: 'variant',
        label: 'variant',
        type: 'select',
        options: ['word-reveal', 'blur-in', 'split-rise'],
        defaultValue: 'word-reveal',
      },
    ],
    render: (p) => (
      <AnimatedText
        text="Precision kinetic typography for Tessera UI"
        variant={p.variant as 'word-reveal'}
        as="h3"
        className="text-xl font-semibold"
      />
    ),
    buildCode: (p) =>
      `<AnimatedText text="Precision kinetic typography for Tessera UI" variant="${p.variant}" as="h3" />`,
  },
  'scroll-storytelling': {
    controls: [],
    render: () => (
      <div className="w-full max-w-lg">
        <ScrollStorytelling
          steps={[
            {
              id: 'c1',
              eyebrow: 'Phase 2',
              title: '1. Semantic Tokens',
              description: 'OKLCH palettes map cleanly across themes.',
              stageContent: <Badge tone="accent">Tokens Stage</Badge>,
            },
            {
              id: 'c2',
              eyebrow: 'Phase 4',
              title: '2. Motion Engine',
              description: 'Progressive CSS + optional Framer physics.',
              stageContent: <Badge tone="success">Motion Stage</Badge>,
            },
          ]}
        />
      </div>
    ),
    buildCode: () => `<Badge>ScrollStorytelling Narrative Stage</Badge>`,
  },
  'interactive-background': {
    controls: [
      {
        key: 'variant',
        label: 'variant',
        type: 'select',
        options: ['grid', 'dots', 'aurora'],
        defaultValue: 'grid',
      },
    ],
    render: (p) => (
      <InteractiveBackground
        variant={p.variant as 'grid'}
        className="flex h-36 w-full max-w-md items-center justify-center rounded-[var(--ts-radius-lg)] border border-[var(--ts-border-subtle)]"
      >
        <Badge tone="accent">{String(p.variant)} backdrop</Badge>
      </InteractiveBackground>
    ),
    buildCode: () => `<Badge>InteractiveBackground Surface</Badge>`,
  },
  'particle-canvas': {
    controls: [],
    render: () => (
      <div className="relative h-36 w-full max-w-md overflow-hidden rounded-[var(--ts-radius-lg)] border border-[var(--ts-border-subtle)]">
        <ParticleCanvas density={24} className="h-full w-full" />
      </div>
    ),
    buildCode: () => `<Badge>ParticleCanvas (rAF paused when hidden)</Badge>`,
  },
  'perspective-card': {
    controls: [],
    render: () => (
      <PerspectiveCard className="w-full max-w-xs p-5">
        <PerspectiveLayer depth={16}>
          <Heading level={4} size="md">
            3D Depth Card
          </Heading>
        </PerspectiveLayer>
        <PerspectiveLayer depth={8}>
          <Text size="xs" tone="secondary">
            Move pointer to tilt multi-depth layers.
          </Text>
        </PerspectiveLayer>
      </PerspectiveCard>
    ),
    buildCode: () => `<Badge>PerspectiveCard</Badge>`,
  },
  'animated-nav-indicator': {
    controls: [
      {
        key: 'variant',
        label: 'variant',
        type: 'select',
        options: ['pill', 'underline', 'dock'],
        defaultValue: 'pill',
      },
    ],
    render: (p) => (
      <AnimatedNav
        variant={p.variant as 'pill'}
        items={[
          { id: 'overview', label: 'Overview' },
          { id: 'tokens', label: 'Tokens' },
          { id: 'motion', label: 'Motion' },
        ]}
        defaultValue="overview"
      />
    ),
    buildCode: () => `<Badge>AnimatedNav Indicator</Badge>`,
  },
  'analytics-bento': {
    controls: [],
    render: () => (
      <Grid columns={2} gap="md" className="w-full max-w-lg">
        <MetricCard
          label="Packages"
          value="15"
          delta="100% ESM"
          deltaTone="positive"
          sparkline={[8, 10, 12, 14, 15]}
        />
        <MetricCard
          label="Registry"
          value="113"
          delta="Schema v2"
          deltaTone="neutral"
          sparkline={[40, 68, 90, 104, 113]}
        />
      </Grid>
    ),
    buildCode: () =>
      `<Grid columns={2} gap="md">\n  <MetricCard label="Packages" value="15" delta="100% ESM" deltaTone="positive" />\n  <MetricCard label="Registry" value="113" delta="Schema v2" deltaTone="neutral" />\n</Grid>`,
  },
  'auth-card': {
    controls: [],
    render: () => (
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Sign in to Workspace</CardTitle>
          <CardDescription>
            Composed block using Card, FormField, Input, and Button.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Stack gap="md">
            <FormField label="Work Email" required>
              <Input type="email" placeholder="alex@company.com" />
            </FormField>
            <FormField label="Password" required>
              <PasswordInput />
            </FormField>
            <Button variant="solid" className="w-full">
              Continue
            </Button>
          </Stack>
        </CardContent>
      </Card>
    ),
    buildCode: () =>
      `<Card>\n  <CardHeader>\n    <CardTitle>Sign in to Workspace</CardTitle>\n    <CardDescription>Composed authentication block.</CardDescription>\n  </CardHeader>\n  <CardContent>\n    <Stack gap="md">\n      <Input placeholder="alex@company.com" />\n      <PasswordInput />\n      <Button variant="solid">Continue</Button>\n    </Stack>\n  </CardContent>\n</Card>`,
  },
};
