import { useMemo, useState } from 'react';
import {
  Badge,
  BarChart,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DataTable,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  FormField,
  Heading,
  Input,
  InteractiveGlassPanel,
  LineChart,
  MagneticButton,
  MetricCard,
  SearchInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SpotlightCard,
  Stack,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  type DataTableColumn,
} from '@tessera-ui/components';
import { ThemeScope } from '@tessera-ui/core';
import { getThemeInlineStyleVars, type ThemeDefinition } from '@tessera-ui/themes';
import type { PreviewSchemeMode, PreviewViewport } from './studioTypes.ts';

interface PlaygroundRow {
  id: string;
  token: string;
  role: string;
  contrast: string;
  status: 'AA Pass' | 'AAA Pass';
}

const SAMPLE_ROWS: readonly PlaygroundRow[] = [
  {
    id: '1',
    token: 'ink-primary / bg-surface',
    role: 'Body Copy',
    contrast: '14.2:1',
    status: 'AAA Pass',
  },
  {
    id: '2',
    token: 'ink-on-accent / accent-solid',
    role: 'Primary CTA',
    contrast: '6.8:1',
    status: 'AA Pass',
  },
  {
    id: '3',
    token: 'accent-ink / accent-soft',
    role: 'Soft Badge',
    contrast: '5.4:1',
    status: 'AA Pass',
  },
  {
    id: '4',
    token: 'success-ink / success-soft',
    role: 'Validation',
    contrast: '5.9:1',
    status: 'AA Pass',
  },
];

const TABLE_COLUMNS: readonly DataTableColumn<PlaygroundRow>[] = [
  { id: 'token', header: 'Token Pair', accessorKey: 'token', sortable: true },
  { id: 'role', header: 'Role', accessorKey: 'role', sortable: true },
  { id: 'contrast', header: 'Ratio', accessorKey: 'contrast', align: 'right', numeric: true },
  {
    id: 'status',
    header: 'WCAG',
    accessorKey: 'status',
    cell: ({ row }) => (
      <Badge tone={row.status === 'AAA Pass' ? 'success' : 'accent'}>{row.status}</Badge>
    ),
  },
];

const CHART_DATA = [
  { quarter: 'Q1', revenue: 42, adoption: 28 },
  { quarter: 'Q2', revenue: 58, adoption: 39 },
  { quarter: 'Q3', revenue: 71, adoption: 54 },
  { quarter: 'Q4', revenue: 89, adoption: 68 },
];

export interface ThemePlaygroundPanelProps {
  theme: ThemeDefinition;
  studioScheme: 'light' | 'dark';
}

export function ThemePlaygroundPanel({ theme, studioScheme }: ThemePlaygroundPanelProps) {
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');
  const [schemeMode, setSchemeMode] = useState<PreviewSchemeMode>('follow');
  const [inspectMode, setInspectMode] = useState(false);
  const [switchOn, setSwitchOn] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectRole, setSelectRole] = useState('architect');
  const [activeTab, setActiveTab] = useState('controls');

  const resolvedPreviewScheme: 'light' | 'dark' =
    schemeMode === 'follow' ? studioScheme : schemeMode;

  const previewVars = useMemo(
    () => getThemeInlineStyleVars(theme, resolvedPreviewScheme),
    [theme, resolvedPreviewScheme],
  );

  const frameWidthStyle =
    viewport === 'mobile'
      ? { maxWidth: '390px' }
      : viewport === 'tablet'
        ? { maxWidth: '768px' }
        : { maxWidth: '100%' };

  const surfaceVariant = theme.config.backdropBlur !== '0px' ? 'glass' : 'default';

  return (
    <section
      aria-label="Real-Time Component Playground"
      className="flex flex-col gap-3 rounded-[var(--ts-radius-surface)] border border-border-default bg-surface p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
        <div className="flex flex-col gap-0.5">
          <Text role="label" size="sm" className="block font-semibold text-[var(--ts-ink-primary)]">
            Live Component Playground
          </Text>
          <Text role="caption" className="block leading-snug">
            Interactive preview scoped directly to active tokens &amp; component overrides.
          </Text>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-[var(--ts-radius-control)] bg-muted p-0.5">
            {(['desktop', 'tablet', 'mobile'] as PreviewViewport[]).map((vp) => (
              <button
                key={vp}
                type="button"
                aria-pressed={viewport === vp}
                onClick={() => setViewport(vp)}
                className={`whitespace-nowrap shrink-0 rounded-[calc(var(--ts-radius-control)-2px)] px-2 py-1 text-[11px] font-medium capitalize transition-colors ${
                  viewport === vp
                    ? 'bg-surface text-ink-primary shadow-xs'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {vp}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-[var(--ts-radius-control)] bg-muted p-0.5">
            {(['follow', 'light', 'dark'] as PreviewSchemeMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={schemeMode === mode}
                onClick={() => setSchemeMode(mode)}
                className={`whitespace-nowrap shrink-0 rounded-[calc(var(--ts-radius-control)-2px)] px-2 py-1 text-[11px] font-medium capitalize transition-colors ${
                  schemeMode === mode
                    ? 'bg-surface text-ink-primary shadow-xs'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {mode === 'follow' ? 'Sync' : mode}
              </button>
            ))}
          </div>

          <Button
            size="sm"
            variant={inspectMode ? 'solid' : 'outline'}
            onClick={() => setInspectMode((v) => !v)}
          >
            {inspectMode ? 'Inspect: On' : 'Interactive'}
          </Button>
        </div>
      </div>

      {inspectMode && (
        <div className="flex flex-wrap gap-2 rounded-[var(--ts-radius-control)] border border-border-subtle bg-canvas px-3 py-2 font-mono text-[11px] text-ink-secondary">
          <span>theme={theme.id}</span>
          <span>scheme={resolvedPreviewScheme}</span>
          <span>density={theme.config.density}</span>
          <span>radiusControl={theme.config.radiusControl}</span>
          <span>border={theme.config.borderWidth}</span>
        </div>
      )}

      <div className="mx-auto w-full transition-all duration-200" style={frameWidthStyle}>
        <ThemeScope
          theme={theme.id}
          colorScheme={resolvedPreviewScheme}
          density={theme.config.density}
          tokens={previewVars}
          className="rounded-[var(--ts-radius-surface)] border border-border-subtle bg-canvas p-4 text-ink-primary"
        >
          <Stack gap="md">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList aria-label="Playground component categories">
                <TabsTrigger value="controls">Actions &amp; Forms</TabsTrigger>
                <TabsTrigger value="surfaces">Surfaces &amp; Overlays</TabsTrigger>
                <TabsTrigger value="data">Data &amp; Charts</TabsTrigger>
              </TabsList>

              <TabsContent value="controls" className="pt-3">
                <Stack gap="md">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button size="sm" variant="solid">
                      Primary Action
                    </Button>
                    <Button size="sm" variant="secondary">
                      Secondary
                    </Button>
                    <Button size="sm" variant="outline">
                      Outline
                    </Button>
                    <Button size="sm" variant="ghost">
                      Ghost
                    </Button>
                    <Button size="sm" variant="danger">
                      Danger
                    </Button>
                    <MagneticButton size="sm" variant="primary">
                      Magnetic CTA
                    </MagneticButton>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <FormField label="Workspace Role">
                      <Select value={selectRole} onValueChange={setSelectRole}>
                        <SelectTrigger aria-label="Workspace role">
                          <SelectValue placeholder="Choose role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="architect">Design Systems Architect</SelectItem>
                          <SelectItem value="engineer">Platform Engineer</SelectItem>
                          <SelectItem value="reviewer">Accessibility Reviewer</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormField>

                    <FormField label="Token Filter">
                      <SearchInput
                        placeholder="Filter tokens..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </FormField>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface px-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <Input
                        aria-label="Sample text input"
                        defaultValue="Semantic border & focus test"
                        className="w-full sm:max-w-[17rem]"
                      />
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Text role="caption">Auto WCAG Audit</Text>
                      <Switch
                        checked={switchOn}
                        onCheckedChange={setSwitchOn}
                        aria-label="Toggle auto WCAG audit"
                      />
                    </div>
                  </div>
                </Stack>
              </TabsContent>

              <TabsContent value="surfaces" className="pt-3">
                <Stack gap="md">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <SpotlightCard className="p-4">
                      <Heading level={4}>Spotlight Surface</Heading>
                      <Text role="caption" className="mt-1">
                        Interactive glass &amp; cursor-reactive surface using theme tokens.
                      </Text>
                    </SpotlightCard>

                    <InteractiveGlassPanel className="p-4">
                      <Heading level={4}>Glass Panel</Heading>
                      <Text role="caption" className="mt-1">
                        Backdrop blur ({theme.config.backdropBlur}) &amp; overlay contrast.
                      </Text>
                    </InteractiveGlassPanel>
                  </div>

                  <Card surface={surfaceVariant}>
                    <CardHeader>
                      <CardTitle>Interactive Overlays</CardTitle>
                      <CardDescription>
                        Dialog, Dropdown Menu, and Tooltip inside live theme scope.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap items-center gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="solid">
                              Open Dialog
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>{theme.label} Modal</DialogTitle>
                              <DialogDescription>
                                Overlays inherit elevation, backdrop blur, and scrim opacity tokens.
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

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="sm" variant="outline">
                              Open Menu
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuLabel>Theme Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>Duplicate Preset</DropdownMenuItem>
                            <DropdownMenuItem>Inspect CSS Vars</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button size="sm" variant="ghost">
                              Hover Tooltip
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Styled via --ts-comp-tooltip-* tokens</TooltipContent>
                        </Tooltip>
                      </div>
                    </CardContent>
                  </Card>
                </Stack>
              </TabsContent>

              <TabsContent value="data" className="pt-3">
                <Stack gap="md">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <MetricCard
                      label="WCAG AA Coverage"
                      value="100%"
                      delta="+2.4%"
                      deltaTone="positive"
                      sparkline={[84, 88, 92, 97, 100]}
                    />
                    <MetricCard
                      label="Active Chart Series"
                      value="5 Ramps"
                      delta="OKLCH"
                      deltaTone="neutral"
                      sparkline={[32, 41, 39, 52, 64]}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    <BarChart
                      title="Quarterly Adoption"
                      data={CHART_DATA}
                      categoryKey="quarter"
                      series={[
                        { key: 'revenue', label: 'Revenue' },
                        { key: 'adoption', label: 'Adoption' },
                      ]}
                      height={180}
                      showTableToggle={false}
                    />
                    <LineChart
                      title="Token Velocity"
                      data={CHART_DATA}
                      categoryKey="quarter"
                      series={[
                        { key: 'revenue', label: 'Throughput' },
                        { key: 'adoption', label: 'Coverage' },
                      ]}
                      height={180}
                      showTableToggle={false}
                    />
                  </div>

                  <DataTable
                    caption="Theme contrast sample table"
                    data={SAMPLE_ROWS}
                    columns={TABLE_COLUMNS}
                    searchable={false}
                    pageSize={4}
                  />
                </Stack>
              </TabsContent>
            </Tabs>
          </Stack>
        </ThemeScope>
      </div>
    </section>
  );
}
