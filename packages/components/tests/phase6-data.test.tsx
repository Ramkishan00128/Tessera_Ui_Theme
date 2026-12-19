import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { ThemeScope } from '@tessera-ui/core';
import {
  DataGrid,
  DataTable,
  InfiniteScroll,
  TreeView,
  VirtualizedList,
  type DataGridColumn,
  type DataTableColumn,
  type TreeNodeData,
} from '../src/data/index.ts';

interface ServiceRow {
  id: string;
  name: string;
  region: string;
  latency: number;
  replicas?: ServiceRow[];
}

const SAMPLE_ROWS: ServiceRow[] = [
  {
    id: 'r1',
    name: 'gateway',
    region: 'us-east',
    latency: 22,
    replicas: [{ id: 'r1-a', name: 'gateway-edge', region: 'us-east-1a', latency: 14 }],
  },
  { id: 'r2', name: 'ledger', region: 'eu-central', latency: 48 },
  { id: 'r3', name: 'search', region: 'us-west', latency: 120 },
  { id: 'r4', name: 'auth', region: 'us-east', latency: 15 },
  { id: 'r5', name: 'worker', region: 'ap-south', latency: 62 },
];

const TABLE_COLUMNS: DataTableColumn<ServiceRow>[] = [
  { id: 'name', header: 'Service', accessorKey: 'name', sortable: true },
  { id: 'region', header: 'Region', accessorKey: 'region', sortable: true },
  { id: 'latency', header: 'Latency', accessorKey: 'latency', sortable: true, numeric: true },
];

const TREE_DATA: TreeNodeData[] = [
  {
    id: 'root',
    label: 'Workspace',
    children: [
      { id: 'docs', label: 'Docs' },
      {
        id: 'src',
        label: 'Source',
        children: [
          { id: 'btn', label: 'Button.tsx' },
          { id: 'grid', label: 'DataGrid.tsx' },
        ],
      },
    ],
  },
  { id: 'remote', label: 'Remote', hasChildren: true },
];

describe('Phase 6 — Advanced Data Components', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('supports DataTable sorting, global/column filters, resizing, column visibility, selection, pagination, and nested sub-rows', async () => {
    const onSelected = vi.fn();
    const { container } = render(
      <DataTable
        caption="Cluster services"
        data={SAMPLE_ROWS}
        columns={TABLE_COLUMNS}
        searchable
        enableColumnFilters
        selectionMode="multiple"
        onSelectedRowIdsChange={onSelected}
        pageSize={3}
        pageSizeOptions={[3, 5]}
        getSubRows={(r) => r.replicas}
        renderSubRow={(r) => <div>Details for {r.name}</div>}
      />,
    );

    // Pagination page 1 shows 3 rows
    expect(screen.getByText('gateway')).toBeInTheDocument();
    expect(screen.queryByText('worker')).not.toBeInTheDocument();

    // Sort by Service ascending -> auth comes first
    const serviceSortBtn = screen.getByRole('button', { name: 'Service' });
    fireEvent.click(serviceSortBtn);
    const serviceHeader = serviceSortBtn.closest('th');
    expect(serviceHeader).toHaveAttribute('aria-sort', 'ascending');
    expect(screen.getByText('auth')).toBeInTheDocument();

    // Global search filter
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search records...' }), {
      target: { value: 'gateway' },
    });
    expect(screen.getByText('gateway')).toBeInTheDocument();
    expect(screen.queryByText('ledger')).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search records...' }), {
      target: { value: '' },
    });

    // Per-column filter toggle + filter
    fireEvent.click(screen.getByRole('button', { name: 'Filters' }));
    fireEvent.change(screen.getByRole('searchbox', { name: 'Filter Region' }), {
      target: { value: 'eu-central' },
    });
    expect(screen.getByText('ledger')).toBeInTheDocument();
    expect(screen.queryByText('gateway')).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Filter Region' }), {
      target: { value: '' },
    });

    // Keyboard column resize
    const resizer = screen.getByRole('separator', { name: 'Resize Service column' });
    expect(resizer).toHaveAttribute('aria-valuenow', '160');
    fireEvent.keyDown(resizer, { key: 'ArrowRight' });
    expect(resizer).toHaveAttribute('aria-valuenow', '176');

    // Column visibility toggle
    fireEvent.click(screen.getByRole('button', { name: 'Columns' }));
    const regionOption = screen
      .getByRole('menu', { name: 'Toggle column visibility' })
      .querySelectorAll('[role="checkbox"]')[1]!;
    fireEvent.click(regionOption);
    expect(screen.queryByRole('columnheader', { name: /Region/ })).not.toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });

    // Row selection + indeterminate page header checkbox
    const rowCheckbox = screen.getByRole('checkbox', { name: 'Select row r4' });
    fireEvent.click(rowCheckbox);
    expect(onSelected).toHaveBeenCalled();
    expect(screen.getByRole('checkbox', { name: 'Select all rows on page' })).toHaveAttribute(
      'aria-checked',
      'mixed',
    );

    // Nested sub-row expansion (find expand button on gateway row)
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search records...' }), {
      target: { value: 'gateway' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Expand row r1' }));
    expect(screen.getByText('Details for gateway')).toBeInTheDocument();
    expect(screen.getByText('gateway-edge')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search records...' }), {
      target: { value: '' },
    });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('virtualizes 5,000 rows in VirtualizedList and 2,500 rows in DataGrid with 2D keyboard nav & inline edit', () => {
    const items = Array.from({ length: 5000 }, (_, i) => ({ id: `i-${i}`, label: `Item ${i}` }));
    const onSelect = vi.fn();
    const { container: listContainer } = render(
      <VirtualizedList
        items={items}
        height={240}
        estimateSize={40}
        aria-label="5000 rows"
        getItemKey={(x) => x.id}
        onItemSelect={onSelect}
        renderItem={(x) => <span>{x.label}</span>}
      />,
    );

    const renderedRows = listContainer.querySelectorAll('.ts-virtual-list-row');
    expect(renderedRows.length).toBeLessThan(30);
    expect(renderedRows.length).toBeGreaterThan(3);

    const listEl = screen.getByRole('list', { name: '5000 rows' });
    fireEvent.keyDown(listEl, { key: 'ArrowDown' });
    fireEvent.keyDown(listEl, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith(items[1], 1);

    // DataGrid with 2,500 rows
    const gridRows = Array.from({ length: 2500 }, (_, i) => ({
      id: `g-${i}`,
      code: `CODE-${i}`,
      notes: `Note ${i}`,
    }));
    const gridCols: DataGridColumn<(typeof gridRows)[number]>[] = [
      { id: 'code', header: 'Code', accessorKey: 'code', pinned: 'left', sortable: true },
      { id: 'notes', header: 'Notes', accessorKey: 'notes', editable: true },
    ];
    const onCellEdit = vi.fn();
    const { container: gridContainer } = render(
      <DataGrid
        data={gridRows}
        columns={gridCols}
        height={260}
        rowHeight={40}
        onCellEdit={onCellEdit}
      />,
    );

    const domGridRows = gridContainer.querySelectorAll('.ts-data-grid-row');
    expect(domGridRows.length).toBeLessThan(30);

    // 2D keyboard move right then Enter to edit Notes in row 0
    const firstCell = gridContainer.querySelector('[role="gridcell"][tabindex="0"]') as HTMLElement;
    expect(firstCell).toBeInTheDocument();
    fireEvent.keyDown(firstCell, { key: 'ArrowRight' });
    const secondCell = gridContainer.querySelectorAll(
      '[role="row"][data-row-index="0"] [role="gridcell"]',
    )[2] as HTMLElement;
    expect(secondCell).toHaveAttribute('tabindex', '0');

    fireEvent.keyDown(secondCell, { key: 'Enter' });
    const editor = screen.getByRole('textbox', { name: 'Edit Notes' });
    fireEvent.change(editor, { target: { value: 'Updated Note 0' } });
    fireEvent.keyDown(editor, { key: 'Enter' });
    expect(onCellEdit).toHaveBeenCalledWith('g-0', 'notes', 'Updated Note 0', gridRows[0]);
  });

  it('supports TreeView keyboard navigation, search auto-expand, tri-state checkboxes, and lazy loading', async () => {
    const onLoadChildren = vi.fn(async () => [{ id: 'rem-1', label: 'plugin-a' }]);
    const onChecked = vi.fn();

    render(
      <TreeView
        nodes={TREE_DATA}
        searchable
        checkable
        defaultExpandedIds={['root']}
        onCheckedIdsChange={onChecked}
        onLoadChildren={onLoadChildren}
      />,
    );

    // Expand Remote lazily
    fireEvent.click(screen.getByRole('button', { name: 'Expand Remote' }));
    await waitFor(() => expect(screen.getByText('plugin-a')).toBeInTheDocument());
    expect(onLoadChildren).toHaveBeenCalledTimes(1);

    // Search filters and auto-expands matching descendants
    fireEvent.change(screen.getByRole('searchbox', { name: 'Filter tree...' }), {
      target: { value: 'DataGrid' },
    });
    expect(screen.getByText('DataGrid.tsx')).toBeInTheDocument();
    expect(screen.queryByText('Docs')).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Filter tree...' }), {
      target: { value: '' },
    });

    // Check Docs -> Workspace becomes mixed (indeterminate)
    fireEvent.click(screen.getByRole('checkbox', { name: 'Check Docs' }));
    expect(onChecked).toHaveBeenCalledWith(['docs']);
    expect(screen.getByRole('checkbox', { name: 'Check Workspace' })).toHaveAttribute(
      'aria-checked',
      'mixed',
    );
  });

  it('handles InfiniteScroll observer, manual Load More, error retry, and dark mode + SSR cleanly', async () => {
    const disconnectSpy = vi.fn();
    let observerCb: IntersectionObserverCallback | null = null;
    class MockIO {
      constructor(cb: IntersectionObserverCallback) {
        observerCb = cb;
      }
      observe() {}
      unobserve() {}
      disconnect = disconnectSpy;
      takeRecords() {
        return [];
      }
      root = null;
      rootMargin = '';
      thresholds = [0];
    }
    vi.stubGlobal('IntersectionObserver', MockIO);

    const onLoadMore = vi.fn();
    const onRetry = vi.fn();
    const { container, rerender, unmount } = render(
      <ThemeScope theme="minimal" colorScheme="dark">
        <InfiniteScroll hasMore onLoadMore={onLoadMore} onRetry={onRetry}>
          <div>Chunk 1</div>
        </InfiniteScroll>
      </ThemeScope>,
    );

    observerCb?.(
      [{ isIntersecting: true } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );
    expect(onLoadMore).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Load more items' }));
    expect(onLoadMore).toHaveBeenCalledTimes(2);

    rerender(
      <ThemeScope theme="minimal" colorScheme="dark">
        <InfiniteScroll hasMore error="Network timeout" onLoadMore={onLoadMore} onRetry={onRetry}>
          <div>Chunk 1</div>
        </InfiniteScroll>
      </ThemeScope>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    const results = await axe(container);
    expect(results).toHaveNoViolations();

    unmount();
    expect(disconnectSpy).toHaveBeenCalled();

    const ssrHtml = renderToString(
      <>
        <DataTable data={SAMPLE_ROWS.slice(0, 2)} columns={TABLE_COLUMNS} pagination={false} />
        <TreeView nodes={TREE_DATA} />
        <VirtualizedList
          items={[{ id: 'a', label: 'SSR Row' }]}
          renderItem={(i) => <span>{i.label}</span>}
        />
      </>,
    );
    expect(ssrHtml).toContain('gateway');
    expect(ssrHtml).toContain('Workspace');
    expect(ssrHtml).toContain('SSR Row');
  });
});
