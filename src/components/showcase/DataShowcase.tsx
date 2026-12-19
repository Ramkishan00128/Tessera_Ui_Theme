import { useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DataGrid,
  DataTable,
  InfiniteScroll,
  Numeric,
  Stack,
  Text,
  TreeView,
  VirtualizedList,
  type DataGridColumn,
  type DataTableColumn,
  type TreeNodeData,
} from '@tessera-ui/components';

interface ShowcaseSectionProps {
  surfaceVariant: 'default' | 'glass';
  filterQuery: string;
}

interface DeploymentRow {
  id: string;
  service: string;
  region: string;
  status: 'healthy' | 'degraded' | 'building';
  latencyMs: number;
  requestsPerMin: number;
  owner: string;
  commit: string;
  replicas?: DeploymentRow[];
}

const DEPLOYMENT_ROWS: DeploymentRow[] = [
  {
    id: 'dep-1',
    service: 'api-gateway',
    region: 'us-east-1',
    status: 'healthy',
    latencyMs: 24,
    requestsPerMin: 18420,
    owner: 'Platform Core',
    commit: '9a4f12c',
    replicas: [
      {
        id: 'dep-1a',
        service: 'api-gateway-edge-a',
        region: 'us-east-1a',
        status: 'healthy',
        latencyMs: 19,
        requestsPerMin: 9310,
        owner: 'Platform Core',
        commit: '9a4f12c',
      },
    ],
  },
  {
    id: 'dep-2',
    service: 'billing-ledger',
    region: 'eu-central-1',
    status: 'healthy',
    latencyMs: 38,
    requestsPerMin: 4180,
    owner: 'FinOps',
    commit: '4d18b0e',
  },
  {
    id: 'dep-3',
    service: 'search-indexer',
    region: 'us-west-2',
    status: 'degraded',
    latencyMs: 142,
    requestsPerMin: 7210,
    owner: 'Discovery',
    commit: '71c3a8a',
  },
  {
    id: 'dep-4',
    service: 'media-transcoder',
    region: 'ap-northeast-1',
    status: 'building',
    latencyMs: 65,
    requestsPerMin: 2150,
    owner: 'Media',
    commit: '30e9f1b',
  },
  {
    id: 'dep-5',
    service: 'auth-broker',
    region: 'us-east-1',
    status: 'healthy',
    latencyMs: 16,
    requestsPerMin: 29400,
    owner: 'Identity',
    commit: '8b22e4d',
  },
  {
    id: 'dep-6',
    service: 'webhook-dispatcher',
    region: 'eu-west-1',
    status: 'healthy',
    latencyMs: 41,
    requestsPerMin: 6120,
    owner: 'Integrations',
    commit: '5c09d3f',
  },
];

interface GridRecord {
  id: string;
  sku: string;
  cluster: string;
  cpuPct: number;
  memoryGb: number;
  note: string;
}

function buildGridDataset(count: number): GridRecord[] {
  const clusters = ['us-east', 'eu-central', 'ap-south', 'us-west'];
  return Array.from({ length: count }, (_, idx) => ({
    id: `node-${idx + 1}`,
    sku: `TS-${String(idx + 1).padStart(4, '0')}`,
    cluster: clusters[idx % clusters.length]!,
    cpuPct: 18 + ((idx * 17) % 74),
    memoryGb: 16 + ((idx * 8) % 112),
    note: idx % 5 === 0 ? 'Double-click or press Enter to edit' : 'Nominal',
  }));
}

const TREE_NODES: TreeNodeData[] = [
  {
    id: 'packages',
    label: 'packages',
    meta: '6 workspaces',
    children: [
      {
        id: 'pkg-core',
        label: 'core',
        description: 'Provider & ThemeScope',
      },
      {
        id: 'pkg-components',
        label: 'components',
        children: [
          { id: 'pkg-comp-data', label: 'data' },
          { id: 'pkg-comp-charts', label: 'charts' },
          { id: 'pkg-comp-sig', label: 'signature' },
        ],
      },
    ],
  },
  {
    id: 'lazy-remote',
    label: 'remote-plugins',
    hasChildren: true,
    meta: 'Lazy load',
  },
];

export function DataShowcase({ surfaceVariant, filterQuery }: ShowcaseSectionProps) {
  const q = filterQuery.trim().toLowerCase();
  const match = (label: string) => !q || label.toLowerCase().includes(q);

  const [gridData, setGridData] = useState<GridRecord[]>(() => buildGridDataset(2000));
  const [infiniteCount, setInfiniteCount] = useState(8);
  const [selectedTree, setSelectedTree] = useState<string[]>(['pkg-comp-data']);

  const largeListItems = useMemo(
    () =>
      Array.from({ length: 5000 }, (_, i) => ({
        id: `event-${i + 1}`,
        title: `Telemetry Event #${i + 1}`,
        source: i % 2 === 0 ? 'edge-router' : 'worker-pool',
        latency: `${12 + (i % 45)}ms`,
      })),
    [],
  );

  const tableColumns: DataTableColumn<DeploymentRow>[] = [
    { id: 'service', header: 'Service', accessorKey: 'service', sortable: true },
    { id: 'region', header: 'Region', accessorKey: 'region', sortable: true },
    {
      id: 'status',
      header: 'Status',
      accessorKey: 'status',
      sortable: true,
      cell: ({ value }) => {
        const s = String(value);
        const tone = s === 'healthy' ? 'success' : s === 'degraded' ? 'danger' : 'warning';
        return <Badge tone={tone}>{s}</Badge>;
      },
    },
    {
      id: 'latencyMs',
      header: 'P95 Latency',
      accessorKey: 'latencyMs',
      sortable: true,
      align: 'right',
      numeric: true,
      cell: ({ value }) => `${String(value)} ms`,
    },
    {
      id: 'requestsPerMin',
      header: 'Req / min',
      accessorKey: 'requestsPerMin',
      sortable: true,
      align: 'right',
      numeric: true,
      cell: ({ value }) => Number(value).toLocaleString(),
    },
    { id: 'owner', header: 'Owner', accessorKey: 'owner', sortable: true },
  ];

  const gridColumns: DataGridColumn<GridRecord>[] = [
    {
      id: 'sku',
      header: 'Node ID',
      accessorKey: 'sku',
      width: 130,
      pinned: 'left',
      sortable: true,
    },
    { id: 'cluster', header: 'Cluster', accessorKey: 'cluster', width: 130, sortable: true },
    {
      id: 'cpuPct',
      header: 'CPU %',
      accessorKey: 'cpuPct',
      width: 110,
      align: 'right',
      numeric: true,
      sortable: true,
      cell: ({ value }) => `${String(value)}%`,
    },
    {
      id: 'memoryGb',
      header: 'RAM (GB)',
      accessorKey: 'memoryGb',
      width: 115,
      align: 'right',
      numeric: true,
      sortable: true,
    },
    { id: 'note', header: 'Notes (Editable)', accessorKey: 'note', width: 260, editable: true },
  ];

  return (
    <Stack gap="lg">
      {match(
        'datatable data table sorting filtering pagination resize visibility selection nested',
      ) && (
        <Card surface={surfaceVariant}>
          <CardHeader>
            <CardTitle>DataTable (Sort, Filter, Resize, Visibility, Selection, Sub-Rows)</CardTitle>
            <CardDescription>
              Client-side or manual pagination, multi-sort, per-column filters, keyboard-resizable
              headers, and expandable nested sub-rows.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={DEPLOYMENT_ROWS}
              columns={tableColumns}
              searchable
              enableColumnFilters
              selectionMode="multiple"
              multiSort
              pageSize={4}
              pageSizeOptions={[4, 6, 10]}
              getSubRows={(row) => row.replicas}
              renderSubRow={(row) => (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
                  <span>
                    Commit <span className="font-mono text-ink-primary">{row.commit}</span> · Owner{' '}
                    {row.owner}
                  </span>
                  <Numeric size="sm">{row.requestsPerMin.toLocaleString()} req/min</Numeric>
                </div>
              )}
            />
          </CardContent>
        </Card>
      )}

      {match('datagrid data grid virtualized 2d keyboard editing') && (
        <Card surface={surfaceVariant}>
          <CardHeader>
            <CardTitle>DataGrid (2,000 Virtualized Rows · 2D Keyboard &amp; Inline Edit)</CardTitle>
            <CardDescription>
              Use arrow keys to move cell focus across 2,000 virtualized rows. Press Enter/F2 or
              double-click the Notes cell to edit inline.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataGrid
              data={gridData}
              columns={gridColumns}
              height={320}
              onCellEdit={(rowId, colId, nextValue) => {
                setGridData((prev) =>
                  prev.map((row) => (row.id === rowId ? { ...row, [colId]: nextValue } : row)),
                );
              }}
            />
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {match('virtualized list infinite scroll') && (
          <Card surface={surfaceVariant}>
            <CardHeader>
              <CardTitle>VirtualizedList (5,000 Rows) &amp; InfiniteScroll</CardTitle>
              <CardDescription>
                Windowed rendering slices only visible rows into the DOM while supporting full
                keyboard navigation.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <VirtualizedList
                items={largeListItems}
                height={220}
                estimateSize={44}
                aria-label="5,000 telemetry events"
                getItemKey={(item) => item.id}
                renderItem={(item) => (
                  <div className="flex w-full items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-ink-primary">{item.title}</span>
                    <span className="text-xs text-ink-muted ts-numeric">
                      {item.source} · {item.latency}
                    </span>
                  </div>
                )}
              />

              <div className="rounded-[var(--ts-radius-control)] border border-border-subtle p-3">
                <Text role="label" size="sm" className="mb-2 block">
                  InfiniteScroll Stream
                </Text>
                <InfiniteScroll
                  hasMore={infiniteCount < 20}
                  onLoadMore={() => setInfiniteCount((c) => Math.min(20, c + 4))}
                  useObserver={false}
                  endMessage="All 20 audit chunks loaded."
                >
                  <div className="grid grid-cols-2 gap-2">
                    {Array.from({ length: infiniteCount }, (_, idx) => (
                      <div
                        key={idx}
                        className="rounded-[var(--ts-radius-xs)] border border-border-subtle bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary ts-numeric"
                      >
                        Chunk #{idx + 1}
                      </div>
                    ))}
                  </div>
                </InfiniteScroll>
              </div>
            </CardContent>
          </Card>
        )}

        {match('tree view hierarchy checkable lazy') && (
          <Card surface={surfaceVariant}>
            <CardHeader>
              <CardTitle>TreeView (WAI-ARIA Tree, Checkboxes &amp; Lazy Load)</CardTitle>
              <CardDescription>
                Supports Arrow/Home/End/typeahead navigation, search auto-expand, tri-state checks,
                and async child loading.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <TreeView
                nodes={TREE_NODES}
                searchable
                checkable
                defaultExpandedIds={['packages', 'pkg-components']}
                selectedIds={selectedTree}
                onSelectedIdsChange={setSelectedTree}
                onLoadChildren={async (parent) => [
                  { id: `${parent.id}-a`, label: 'analytics-sink.ts', meta: '14 KB' },
                  { id: `${parent.id}-b`, label: 'edge-cache.ts', meta: '9 KB' },
                ]}
              />
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>Selected node: {selectedTree[0] ?? 'none'}</span>
                <Button size="sm" variant="ghost" onClick={() => setSelectedTree(['pkg-core'])}>
                  Focus core
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Stack>
  );
}
