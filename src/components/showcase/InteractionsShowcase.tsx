import { useState } from 'react';
import {
  AdvancedCombobox,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CommandCenter,
  CommandCenterDialog,
  ComparisonSlider,
  FileManager,
  KanbanBoard,
  MultiSelect,
  NestedNavigation,
  SortableList,
  SplitView,
  Stack,
  Text,
  Timeline,
  TimelineContent,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  Wizard,
  WizardContent,
  WizardFooter,
  WizardStep,
  WizardStepper,
  type CommandCenterAction,
  type FileManagerEntry,
  type KanbanColumnData,
  type MultiSelectOption,
  type NestedNavNode,
} from '@tessera-ui/components';

interface ShowcaseSectionProps {
  surfaceVariant: 'default' | 'glass';
  filterQuery: string;
}

const COMMAND_ACTIONS: CommandCenterAction[] = [
  {
    id: 'deploy-prod',
    title: 'Promote Canary to Production',
    subtitle: 'Roll out release v2.8.4 across 3 primary clusters',
    scope: 'actions',
    category: 'Release',
    shortcut: ['⌘', 'P'],
    pinned: true,
  },
  {
    id: 'open-tokens',
    title: 'Inspect Design Token Contract',
    subtitle: 'Open OKLCH semantic ramps and contrast audits',
    scope: 'files',
    category: 'Tokens',
    shortcut: ['G', 'T'],
    recent: true,
  },
  {
    id: 'audit-a11y',
    title: 'Run Accessibility Verification',
    subtitle: 'Execute vitest-axe checks across light and dark scopes',
    scope: 'actions',
    category: 'Quality',
    shortcut: ['⌘', '⇧', 'A'],
  },
];

const INITIAL_KANBAN: KanbanColumnData[] = [
  {
    id: 'backlog',
    title: 'Queued',
    wipLimit: 4,
    items: [
      {
        id: 'k-1',
        title: 'Audit virtual grid keyboard loops',
        priority: 'high',
        tag: 'Data',
        due: 'Thu',
      },
      {
        id: 'k-2',
        title: 'Document chart table toggle',
        priority: 'medium',
        tag: 'Charts',
        due: 'Fri',
      },
    ],
  },
  {
    id: 'progress',
    title: 'In Progress',
    wipLimit: 2,
    items: [
      {
        id: 'k-3',
        title: 'Verify dark theme contrast',
        priority: 'high',
        tag: 'Tokens',
        due: 'Today',
      },
    ],
  },
  {
    id: 'done',
    title: 'Complete',
    items: [
      {
        id: 'k-4',
        title: 'Publish subpath TypeScript entries',
        priority: 'low',
        tag: 'Build',
        due: 'Mon',
      },
    ],
  },
];

const INITIAL_FILES: FileManagerEntry[] = [
  {
    id: 'f-docs',
    name: 'architecture',
    type: 'folder',
    parentId: null,
    updatedAt: '2026-12-10',
    owner: 'Core',
  },
  {
    id: 'f-spec',
    name: 'motion-spec.md',
    type: 'file',
    parentId: null,
    sizeBytes: 18420,
    updatedAt: '2026-12-14',
    mimeType: 'Markdown',
    owner: 'Design',
  },
  {
    id: 'f-tokens',
    name: 'tokens.json',
    type: 'file',
    parentId: null,
    sizeBytes: 42910,
    updatedAt: '2026-12-15',
    mimeType: 'JSON',
    owner: 'Tokens',
  },
  {
    id: 'f-adr',
    name: 'adr-004-virtualization.md',
    type: 'file',
    parentId: 'f-docs',
    sizeBytes: 9840,
    updatedAt: '2026-12-12',
    mimeType: 'Markdown',
    owner: 'Core',
  },
];

const MULTI_OPTIONS: MultiSelectOption[] = [
  { value: 'react', label: 'React 19', description: 'Concurrent UI runtime' },
  { value: 'ts', label: 'TypeScript 7', description: 'Strict typed exports' },
  { value: 'a11y', label: 'WCAG 2.2 AA', description: 'Contrast & keyboard audited' },
  { value: 'ssr', label: 'RSC & SSR Safe', description: 'Zero hydration mismatch' },
  { value: 'motion', label: 'Reduced Motion', description: 'OS preference parity' },
];

const NESTED_NAV: NestedNavNode[] = [
  {
    id: 'sys',
    label: 'Design System',
    children: [
      { id: 'sys-tokens', label: 'Semantic Tokens', badge: '42' },
      {
        id: 'sys-components',
        label: 'Components',
        children: [
          { id: 'sys-data', label: 'Data Grid & Tables' },
          { id: 'sys-charts', label: 'Accessible Charts' },
        ],
      },
    ],
  },
  { id: 'sys-perf', label: 'Performance Benchmarks' },
];

export function InteractionsShowcase({ surfaceVariant, filterQuery }: ShowcaseSectionProps) {
  const q = filterQuery.trim().toLowerCase();
  const match = (label: string) => !q || label.toLowerCase().includes(q);

  const [cmdOpen, setCmdOpen] = useState(false);
  const [kanbanCols, setKanbanCols] = useState(INITIAL_KANBAN);
  const [sortableItems, setSortableItems] = useState([
    { id: 'prio-1', label: 'Keyboard focus containment' },
    { id: 'prio-2', label: 'Zero hardcoded color contract' },
    { id: 'prio-3', label: 'Windowed virtualization' },
  ]);
  const [files, setFiles] = useState(INITIAL_FILES);
  const [tags, setTags] = useState<string[]>(['react', 'a11y']);
  const [comboVal, setComboVal] = useState<string | string[]>('ts');
  const [navActive, setNavActive] = useState('sys-data');
  const [wizardDone, setWizardDone] = useState(false);

  return (
    <Stack gap="lg">
      {match('command center dialog scoped shortcut') && (
        <Card surface={surfaceVariant}>
          <CardHeader>
            <CardTitle>CommandCenter &amp; CommandCenterDialog</CardTitle>
            <CardDescription>
              Scoped command runner with keyboard Backspace scope-clearing, shortcut hints, and live
              side preview.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <Text role="caption">Inline workbench or modal launch</Text>
              <Button size="sm" variant="outline" onClick={() => setCmdOpen(true)}>
                Open Command Dialog
              </Button>
            </div>
            <CommandCenter
              actions={COMMAND_ACTIONS}
              scopes={[
                { id: 'all', label: 'All' },
                { id: 'actions', label: 'Actions' },
                { id: 'files', label: 'Files' },
              ]}
            />
            <CommandCenterDialog
              open={cmdOpen}
              onOpenChange={setCmdOpen}
              actions={COMMAND_ACTIONS}
              scopes={[
                { id: 'all', label: 'All' },
                { id: 'actions', label: 'Actions' },
                { id: 'files', label: 'Files' },
              ]}
            />
          </CardContent>
        </Card>
      )}

      {match('kanban board drag drop sortable') && (
        <Card surface={surfaceVariant}>
          <CardHeader>
            <CardTitle>KanbanBoard &amp; SortableList (Drag-and-Drop + Keyboard)</CardTitle>
            <CardDescription>
              Drag cards or use arrow transfer controls across lanes with live WIP tracking, plus
              keyboard-reorderable SortableList (Space/Enter to grab, Arrows to move).
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <KanbanBoard
              columns={kanbanCols}
              onColumnsChange={setKanbanCols}
              onAddCard={(colId, title) =>
                setKanbanCols((prev) =>
                  prev.map((c) =>
                    c.id === colId
                      ? {
                          ...c,
                          items: [...c.items, { id: `k-${Date.now()}`, title, priority: 'medium' }],
                        }
                      : c,
                  ),
                )
              }
            />

            <div>
              <Text role="label" size="sm" className="mb-2 block">
                Keyboard-Accessible SortableList
              </Text>
              <SortableList
                items={sortableItems}
                onReorder={setSortableItems}
                renderItem={(item, idx, { grabbed }) => (
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-ink-primary">{item.label}</span>
                    <span className="text-xs text-ink-muted ts-numeric">
                      {grabbed ? 'Grabbed · Arrow keys' : `#${idx + 1}`}
                    </span>
                  </div>
                )}
              />
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {match('wizard multi step validation') && (
          <Card surface={surfaceVariant}>
            <CardHeader>
              <CardTitle>Multi-Step Wizard</CardTitle>
              <CardDescription>
                Linear workflow stepper with async validation hooks and completion callback.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Wizard
                steps={[
                  { id: 'org', title: 'Workspace', description: 'Tenant setup' },
                  { id: 'security', title: 'Policy', description: 'Access rules' },
                  { id: 'launch', title: 'Review', description: 'Confirm state' },
                ]}
                onComplete={() => setWizardDone(true)}
              >
                <WizardStepper />
                <WizardContent>
                  <WizardStep stepId="org">
                    <Text role="body" size="sm">
                      Configure default workspace region and semantic theme polarity.
                    </Text>
                  </WizardStep>
                  <WizardStep stepId="security">
                    <Text role="body" size="sm">
                      Enforce WCAG 2.2 contrast validation and strict session boundaries.
                    </Text>
                  </WizardStep>
                  <WizardStep stepId="launch">
                    <Text role="body" size="sm">
                      {wizardDone
                        ? 'Provisioning confirmed and queued.'
                        : 'Ready to finalize setup.'}
                    </Text>
                  </WizardStep>
                </WizardContent>
                <WizardFooter />
              </Wizard>
            </CardContent>
          </Card>
        )}

        {match('timeline events history') && (
          <Card surface={surfaceVariant}>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
              <CardDescription>
                Semantic ordered timeline with status tones and expandable diagnostic details.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Timeline>
                <TimelineItem tone="success">
                  <TimelineMarker />
                  <div>
                    <TimelineTime dateTime="2026-12-15T09:14:00Z">09:14 UTC</TimelineTime>
                    <TimelineContent
                      title="Canary cluster verified"
                      description="Zero hydration errors across 55 core and 32 advanced modules."
                      details="Bundle size delta stayed under +4.2 KB gzipped per subpath entry."
                    />
                  </div>
                </TimelineItem>
                <TimelineItem tone="accent">
                  <TimelineMarker />
                  <div>
                    <TimelineTime dateTime="2026-12-15T09:42:00Z">09:42 UTC</TimelineTime>
                    <TimelineContent
                      title="Accessibility audit completed"
                      description="Light and dark ThemeScope axe assertions passed."
                    />
                  </div>
                </TimelineItem>
              </Timeline>
            </CardContent>
          </Card>
        )}
      </div>

      {match('file manager explorer folders grid list') && (
        <Card surface={surfaceVariant}>
          <CardHeader>
            <CardTitle>FileManager</CardTitle>
            <CardDescription>
              Directory navigation with breadcrumb trail, list/grid views, folder creation,
              multi-select, and detail inspector.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FileManager
              entries={files}
              onCreateFolder={(parentId, name) =>
                setFiles((prev) => [
                  ...prev,
                  {
                    id: `folder-${Date.now()}`,
                    name,
                    type: 'folder',
                    parentId,
                    updatedAt: '2026-12-15',
                    owner: 'You',
                  },
                ])
              }
              onDeleteEntries={(ids) =>
                setFiles((prev) => prev.filter((item) => !ids.includes(item.id)))
              }
            />
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {match('multiselect combobox creatable async') && (
          <Card surface={surfaceVariant}>
            <CardHeader>
              <CardTitle>MultiSelect &amp; AdvancedCombobox</CardTitle>
              <CardDescription>
                Chip-based multi-select with overflow badges plus creatable async-capable combobox.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div>
                <Text role="label" size="sm" className="mb-1.5 block">
                  Capabilities (MultiSelect)
                </Text>
                <MultiSelect
                  options={MULTI_OPTIONS}
                  value={tags}
                  onValueChange={setTags}
                  maxCount={2}
                />
              </div>
              <div>
                <Text role="label" size="sm" className="mb-1.5 block">
                  Creatable Runtime (AdvancedCombobox)
                </Text>
                <AdvancedCombobox
                  options={MULTI_OPTIONS}
                  value={comboVal}
                  onValueChange={setComboVal}
                  creatable
                />
              </div>
            </CardContent>
          </Card>
        )}

        {match('nested navigation split view comparison slider') && (
          <Card surface={surfaceVariant}>
            <CardHeader>
              <CardTitle>NestedNavigation, SplitView &amp; ComparisonSlider</CardTitle>
              <CardDescription>
                Auto-expanding tree navigation paired with collapsible SplitView and ARIA
                before/after ComparisonSlider.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <SplitView
                primaryTitle="Tree"
                secondaryTitle="Compare"
                defaultRatio={42}
                primary={
                  <NestedNavigation
                    items={NESTED_NAV}
                    activeId={navActive}
                    onActiveChange={(id) => setNavActive(id)}
                  />
                }
                secondary={
                  <ComparisonSlider
                    beforeLabel="Tokens Light"
                    afterLabel="Tokens Dark"
                    before={
                      <div className="flex h-full items-center justify-center bg-canvas p-6 text-sm font-medium text-ink-primary">
                        Light Surface Baseline ({navActive})
                      </div>
                    }
                    after={
                      <div className="flex h-full items-center justify-center bg-muted p-6 text-sm font-medium text-ink-primary">
                        Contrast Inverted Variant
                      </div>
                    }
                  />
                }
              />
            </CardContent>
          </Card>
        )}
      </div>
    </Stack>
  );
}
