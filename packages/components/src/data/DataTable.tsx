'use client';

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronRightIcon,
  ColumnsIcon,
  FilterIcon,
  SearchIcon,
} from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import { EmptyState, ErrorState, LoadingState } from '../feedback/StateViews.tsx';
import { Checkbox } from '../forms/Checkbox.tsx';
import { Pagination } from '../navigation/Pagination.tsx';

export interface DataTableSortState {
  id: string;
  desc: boolean;
}

export interface DataTableColumn<TData> {
  id: string;
  header: ReactNode;
  accessorKey?: keyof TData;
  accessorFn?: (row: TData) => unknown;
  cell?: (ctx: {
    row: TData;
    value: unknown;
    rowIndex: number;
    depth: number;
    expanded: boolean;
    toggleExpand: () => void;
  }) => ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  filterPlaceholder?: string;
  hideable?: boolean;
  resizable?: boolean;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  align?: 'left' | 'center' | 'right';
  numeric?: boolean;
}

export interface DataTableProps<TData> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  data: readonly TData[];
  columns: readonly DataTableColumn<TData>[];
  getRowId?: (row: TData, index: number) => string;
  caption?: string;

  // Sorting
  sorting?: readonly DataTableSortState[];
  defaultSorting?: readonly DataTableSortState[];
  onSortingChange?: (sorting: DataTableSortState[]) => void;
  multiSort?: boolean;

  // Filtering
  searchable?: boolean;
  searchPlaceholder?: string;
  globalFilter?: string;
  defaultGlobalFilter?: string;
  onGlobalFilterChange?: (value: string) => void;
  enableColumnFilters?: boolean;
  columnFilters?: Record<string, string>;
  defaultColumnFilters?: Record<string, string>;
  onColumnFiltersChange?: (filters: Record<string, string>) => void;

  // Columns
  enableColumnVisibility?: boolean;
  columnVisibility?: Record<string, boolean>;
  defaultColumnVisibility?: Record<string, boolean>;
  onColumnVisibilityChange?: (visibility: Record<string, boolean>) => void;
  enableColumnResizing?: boolean;
  columnWidths?: Record<string, number>;
  onColumnWidthsChange?: (widths: Record<string, number>) => void;

  // Selection
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedRowIds?: readonly string[];
  defaultSelectedRowIds?: readonly string[];
  onSelectedRowIdsChange?: (ids: string[]) => void;

  // Pagination
  pagination?: boolean;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  pageSize?: number;
  pageSizeOptions?: readonly number[];
  onPageSizeChange?: (pageSize: number) => void;
  totalRows?: number;
  manualPagination?: boolean;

  // Nested rows / sub-tables
  getSubRows?: (row: TData) => readonly TData[] | undefined;
  renderSubRow?: (row: TData) => ReactNode;
  expandedRowIds?: readonly string[];
  defaultExpandedRowIds?: readonly string[];
  onExpandedRowIdsChange?: (ids: string[]) => void;

  // States & layout
  loading?: boolean;
  error?: string | ReactNode;
  onRetry?: () => void;
  emptyState?: ReactNode;
  stickyHeader?: boolean;
  dense?: boolean;
  toolbarActions?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

function getColumnValue<TData>(row: TData, column: DataTableColumn<TData>): unknown {
  if (column.accessorFn) return column.accessorFn(row);
  if (column.accessorKey !== undefined) {
    return (row as Record<string, unknown>)[String(column.accessorKey)];
  }
  return (row as Record<string, unknown>)[column.id];
}

function compareValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

export function DataTable<TData>({
  data,
  columns,
  getRowId,
  caption,
  sorting: controlledSorting,
  defaultSorting = [],
  onSortingChange,
  multiSort = false,
  searchable = false,
  searchPlaceholder = 'Search records...',
  globalFilter: controlledGlobalFilter,
  defaultGlobalFilter = '',
  onGlobalFilterChange,
  enableColumnFilters = false,
  columnFilters: controlledColumnFilters,
  defaultColumnFilters = {},
  onColumnFiltersChange,
  enableColumnVisibility = true,
  columnVisibility: controlledVisibility,
  defaultColumnVisibility = {},
  onColumnVisibilityChange,
  enableColumnResizing = true,
  columnWidths: controlledWidths,
  onColumnWidthsChange,
  selectionMode = 'none',
  selectedRowIds: controlledSelected,
  defaultSelectedRowIds = [],
  onSelectedRowIdsChange,
  pagination = true,
  page: controlledPage,
  defaultPage = 1,
  onPageChange,
  pageSize: controlledPageSize,
  pageSizeOptions = [5, 10, 25, 50],
  onPageSizeChange,
  totalRows,
  manualPagination = false,
  getSubRows,
  renderSubRow,
  expandedRowIds: controlledExpanded,
  defaultExpandedRowIds = [],
  onExpandedRowIdsChange,
  loading = false,
  error,
  onRetry,
  emptyState,
  stickyHeader = true,
  dense = false,
  toolbarActions,
  className,
  ref,
  ...rest
}: DataTableProps<TData>) {
  const [uncontrolledSorting, setUncontrolledSorting] = useState<DataTableSortState[]>(() => [
    ...defaultSorting,
  ]);
  const [uncontrolledGlobalFilter, setUncontrolledGlobalFilter] = useState(defaultGlobalFilter);
  const [uncontrolledColumnFilters, setUncontrolledColumnFilters] =
    useState<Record<string, string>>(defaultColumnFilters);
  const [uncontrolledVisibility, setUncontrolledVisibility] =
    useState<Record<string, boolean>>(defaultColumnVisibility);
  const [uncontrolledWidths, setUncontrolledWidths] = useState<Record<string, number>>({});
  const [uncontrolledSelected, setUncontrolledSelected] = useState<string[]>(() => [
    ...defaultSelectedRowIds,
  ]);
  const [uncontrolledPage, setUncontrolledPage] = useState(defaultPage);
  const [uncontrolledPageSize, setUncontrolledPageSize] = useState<number>(
    controlledPageSize ?? pageSizeOptions[1] ?? pageSizeOptions[0] ?? 10,
  );
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState<string[]>(() => [
    ...defaultExpandedRowIds,
  ]);
  const [showColumnFilters, setShowColumnFilters] = useState(false);
  const [columnsMenuOpen, setColumnsMenuOpen] = useState(false);

  const columnsMenuRef = useRef<HTMLDivElement | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);

  const sorting = controlledSorting ?? uncontrolledSorting;
  const globalFilter = controlledGlobalFilter ?? uncontrolledGlobalFilter;
  const columnFilters = controlledColumnFilters ?? uncontrolledColumnFilters;
  const columnVisibility = controlledVisibility ?? uncontrolledVisibility;
  const columnWidths = controlledWidths ?? uncontrolledWidths;
  const selectedIds = useMemo(
    () => new Set(controlledSelected ?? uncontrolledSelected),
    [controlledSelected, uncontrolledSelected],
  );
  const expandedIds = useMemo(
    () => new Set(controlledExpanded ?? uncontrolledExpanded),
    [controlledExpanded, uncontrolledExpanded],
  );
  const currentPage = controlledPage ?? uncontrolledPage;
  const pageSize = controlledPageSize ?? uncontrolledPageSize;

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!columnsMenuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (columnsMenuRef.current && !columnsMenuRef.current.contains(event.target as Node)) {
        setColumnsMenuOpen(false);
      }
    };
    const handleKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setColumnsMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [columnsMenuOpen]);

  const setSorting = useCallback(
    (next: DataTableSortState[]) => {
      if (controlledSorting === undefined) setUncontrolledSorting(next);
      onSortingChange?.(next);
    },
    [controlledSorting, onSortingChange],
  );

  const setGlobalFilter = useCallback(
    (next: string) => {
      if (controlledGlobalFilter === undefined) setUncontrolledGlobalFilter(next);
      if (controlledPage === undefined) setUncontrolledPage(1);
      onGlobalFilterChange?.(next);
      onPageChange?.(1);
    },
    [controlledGlobalFilter, controlledPage, onGlobalFilterChange, onPageChange],
  );

  const setColumnFilter = useCallback(
    (colId: string, val: string) => {
      const next = { ...columnFilters, [colId]: val };
      if (controlledColumnFilters === undefined) setUncontrolledColumnFilters(next);
      if (controlledPage === undefined) setUncontrolledPage(1);
      onColumnFiltersChange?.(next);
      onPageChange?.(1);
    },
    [columnFilters, controlledColumnFilters, controlledPage, onColumnFiltersChange, onPageChange],
  );

  const setVisibility = useCallback(
    (colId: string, visible: boolean) => {
      const next = { ...columnVisibility, [colId]: visible };
      if (controlledVisibility === undefined) setUncontrolledVisibility(next);
      onColumnVisibilityChange?.(next);
    },
    [columnVisibility, controlledVisibility, onColumnVisibilityChange],
  );

  const setColWidth = useCallback(
    (colId: string, width: number) => {
      const next = { ...columnWidths, [colId]: width };
      if (controlledWidths === undefined) setUncontrolledWidths(next);
      onColumnWidthsChange?.(next);
    },
    [columnWidths, controlledWidths, onColumnWidthsChange],
  );

  const setSelected = useCallback(
    (next: string[]) => {
      if (controlledSelected === undefined) setUncontrolledSelected(next);
      onSelectedRowIdsChange?.(next);
    },
    [controlledSelected, onSelectedRowIdsChange],
  );

  const setExpanded = useCallback(
    (next: string[]) => {
      if (controlledExpanded === undefined) setUncontrolledExpanded(next);
      onExpandedRowIdsChange?.(next);
    },
    [controlledExpanded, onExpandedRowIdsChange],
  );

  const setPage = useCallback(
    (nextPage: number) => {
      if (controlledPage === undefined) setUncontrolledPage(nextPage);
      onPageChange?.(nextPage);
    },
    [controlledPage, onPageChange],
  );

  const setPageSize = useCallback(
    (nextSize: number) => {
      if (controlledPageSize === undefined) setUncontrolledPageSize(nextSize);
      if (controlledPage === undefined) setUncontrolledPage(1);
      onPageSizeChange?.(nextSize);
      onPageChange?.(1);
    },
    [controlledPage, controlledPageSize, onPageChange, onPageSizeChange],
  );

  const visibleColumns = useMemo(
    () => columns.filter((col) => columnVisibility[col.id] !== false),
    [columnVisibility, columns],
  );

  const resolveRowId = useCallback(
    (row: TData, idx: number, prefix = ''): string => {
      if (getRowId) return getRowId(row, idx);
      const record = row as Record<string, unknown>;
      if (record.id !== undefined && record.id !== null) return String(record.id);
      return `${prefix}row-${idx}`;
    },
    [getRowId],
  );

  const filteredRows = useMemo(() => {
    const q = globalFilter.trim().toLowerCase();
    const activeColFilters = Object.entries(columnFilters).filter(([, v]) => v.trim().length > 0);
    if (!q && activeColFilters.length === 0) return data;

    return data.filter((row) => {
      if (q) {
        const matchesGlobal = columns.some((col) => {
          const val = getColumnValue(row, col);
          return val !== null && val !== undefined && String(val).toLowerCase().includes(q);
        });
        if (!matchesGlobal) return false;
      }

      for (const [colId, filterVal] of activeColFilters) {
        const col = columns.find((c) => c.id === colId);
        if (!col) continue;
        const val = getColumnValue(row, col);
        if (
          !String(val ?? '')
            .toLowerCase()
            .includes(filterVal.trim().toLowerCase())
        ) {
          return false;
        }
      }

      return true;
    });
  }, [columnFilters, columns, data, globalFilter]);

  const sortedRows = useMemo(() => {
    if (sorting.length === 0) return filteredRows;
    const copy = [...filteredRows];
    copy.sort((a, b) => {
      for (const sort of sorting) {
        const col = columns.find((c) => c.id === sort.id);
        if (!col) continue;
        const cmp = compareValues(getColumnValue(a, col), getColumnValue(b, col));
        if (cmp !== 0) return sort.desc ? -cmp : cmp;
      }
      return 0;
    });
    return copy;
  }, [columns, filteredRows, sorting]);

  const effectiveTotalRows = manualPagination
    ? (totalRows ?? sortedRows.length)
    : sortedRows.length;
  const totalPages = Math.max(1, Math.ceil(effectiveTotalRows / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const pagedRows = useMemo(() => {
    if (!pagination || manualPagination) return sortedRows;
    const start = (safePage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [manualPagination, pageSize, pagination, safePage, sortedRows]);

  const toggleSort = useCallback(
    (colId: string, additive: boolean) => {
      const existing = sorting.find((s) => s.id === colId);
      if (!existing) {
        const entry = { id: colId, desc: false };
        setSorting(multiSort && additive ? [...sorting, entry] : [entry]);
      } else if (!existing.desc) {
        const updated = sorting.map((s) => (s.id === colId ? { ...s, desc: true } : s));
        setSorting(multiSort && additive ? updated : [{ id: colId, desc: true }]);
      } else {
        const filtered = sorting.filter((s) => s.id !== colId);
        setSorting(multiSort && additive ? filtered : []);
      }
    },
    [multiSort, setSorting, sorting],
  );

  const toggleRowExpand = useCallback(
    (rowId: string) => {
      const next = new Set(expandedIds);
      if (next.has(rowId)) next.delete(rowId);
      else next.add(rowId);
      setExpanded([...next]);
    },
    [expandedIds, setExpanded],
  );

  const toggleRowSelect = useCallback(
    (rowId: string) => {
      if (selectionMode === 'none') return;
      if (selectionMode === 'single') {
        setSelected(selectedIds.has(rowId) ? [] : [rowId]);
        return;
      }
      const next = new Set(selectedIds);
      if (next.has(rowId)) next.delete(rowId);
      else next.add(rowId);
      setSelected([...next]);
    },
    [selectedIds, selectionMode, setSelected],
  );

  const pageRowIds = useMemo(
    () => pagedRows.map((row, idx) => resolveRowId(row, idx)),
    [pagedRows, resolveRowId],
  );

  const selectedOnPage = pageRowIds.filter((id) => selectedIds.has(id)).length;
  const allPageSelected = pageRowIds.length > 0 && selectedOnPage === pageRowIds.length;
  const somePageSelected = selectedOnPage > 0 && !allPageSelected;

  const toggleSelectAllPage = useCallback(() => {
    if (selectionMode !== 'multiple') return;
    const next = new Set(selectedIds);
    if (allPageSelected) {
      for (const id of pageRowIds) next.delete(id);
    } else {
      for (const id of pageRowIds) next.add(id);
    }
    setSelected([...next]);
  }, [allPageSelected, pageRowIds, selectedIds, selectionMode, setSelected]);

  const startResizePointer = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>, col: DataTableColumn<TData>) => {
      event.preventDefault();
      event.stopPropagation();
      const startX = event.clientX;
      const baseWidth = columnWidths[col.id] ?? col.width ?? 160;
      const minW = col.minWidth ?? 72;
      const maxW = col.maxWidth ?? 520;

      const onMove = (moveEvent: PointerEvent) => {
        const delta = moveEvent.clientX - startX;
        const clamped = Math.max(minW, Math.min(maxW, baseWidth + delta));
        setColWidth(col.id, clamped);
      };
      const cleanup = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', cleanup);
        dragCleanupRef.current = null;
      };
      dragCleanupRef.current?.();
      dragCleanupRef.current = cleanup;
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', cleanup);
    },
    [columnWidths, setColWidth],
  );

  const handleResizeKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, col: DataTableColumn<TData>) => {
      const baseWidth = columnWidths[col.id] ?? col.width ?? 160;
      const minW = col.minWidth ?? 72;
      const maxW = col.maxWidth ?? 520;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setColWidth(col.id, Math.min(maxW, baseWidth + 16));
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setColWidth(col.id, Math.max(minW, baseWidth - 16));
      }
    },
    [columnWidths, setColWidth],
  );

  const hasExpandableColumn = Boolean(renderSubRow || getSubRows);
  const totalRenderedCols =
    visibleColumns.length + (selectionMode !== 'none' ? 1 : 0) + (hasExpandableColumn ? 1 : 0);

  if (error) {
    return (
      <ErrorState
        title="Failed to load table data"
        description={typeof error === 'string' ? error : 'Unable to fetch table records.'}
        onRetry={onRetry}
      />
    );
  }

  const hasToolbar =
    searchable || enableColumnFilters || enableColumnVisibility || Boolean(toolbarActions);

  const renderRowTree = (row: TData, idx: number, depth: number, prefix = ''): ReactNode => {
    const rowId = resolveRowId(row, idx, prefix);
    const subRows = getSubRows ? getSubRows(row) : undefined;
    const isExpandable = Boolean(renderSubRow || (subRows && subRows.length > 0));
    const isExpanded = expandedIds.has(rowId);
    const isSelected = selectedIds.has(rowId);

    return (
      <Fragment key={rowId}>
        <tr
          data-selected={isSelected ? 'true' : undefined}
          data-expanded={isExpanded ? 'true' : undefined}
          className={cx('ts-table-row', isSelected && 'ts-table-row--selected')}
        >
          {selectionMode !== 'none' && (
            <td className="ts-table-cell ts-table-cell--checkbox">
              <Checkbox
                aria-label={`Select row ${rowId}`}
                checked={isSelected}
                onCheckedChange={() => toggleRowSelect(rowId)}
              />
            </td>
          )}

          {hasExpandableColumn && (
            <td className="ts-table-cell ts-table-cell--expand">
              {isExpandable && (
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-label={isExpanded ? `Collapse row ${rowId}` : `Expand row ${rowId}`}
                  className={cx('ts-table-expand-btn', isExpanded && 'ts-table-expand-btn--open')}
                  onClick={() => toggleRowExpand(rowId)}
                >
                  <ChevronRightIcon size={14} />
                </button>
              )}
            </td>
          )}

          {visibleColumns.map((col, colIdx) => {
            const val = getColumnValue(row, col);
            const width = columnWidths[col.id] ?? col.width;
            return (
              <td
                key={col.id}
                className={cx(
                  'ts-table-cell',
                  col.align === 'right' && 'ts-table-cell--right',
                  col.align === 'center' && 'ts-table-cell--center',
                  col.numeric && 'ts-numeric',
                )}
                style={{
                  ...(width ? { width: `${width}px`, minWidth: `${width}px` } : undefined),
                  ...(colIdx === 0 && depth > 0
                    ? { paddingInlineStart: `${0.75 + depth * 1.25}rem` }
                    : undefined),
                }}
              >
                {col.cell
                  ? col.cell({
                      row,
                      value: val,
                      rowIndex: idx,
                      depth,
                      expanded: isExpanded,
                      toggleExpand: () => toggleRowExpand(rowId),
                    })
                  : (val as ReactNode)}
              </td>
            );
          })}
        </tr>

        {isExpanded && renderSubRow && (
          <tr className="ts-table-subrow">
            <td colSpan={totalRenderedCols} className="ts-table-subrow-cell">
              {renderSubRow(row)}
            </td>
          </tr>
        )}

        {isExpanded &&
          subRows &&
          subRows.map((child, childIdx) =>
            renderRowTree(child, childIdx, depth + 1, `${rowId}-sub-`),
          )}
      </Fragment>
    );
  };

  return (
    <div
      ref={ref}
      className={cx('ts-data-table', dense && 'ts-data-table--dense', className)}
      {...rest}
    >
      {hasToolbar && (
        <div className="ts-data-table-toolbar">
          <div className="ts-data-table-toolbar-left">
            {searchable && (
              <div className="ts-data-table-search">
                <SearchIcon size={14} className="ts-data-table-search-icon" />
                <input
                  type="search"
                  value={globalFilter}
                  onChange={(e) => setGlobalFilter(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="ts-data-table-search-input"
                />
              </div>
            )}

            {selectionMode === 'multiple' && selectedIds.size > 0 && (
              <span className="ts-data-table-selection-summary ts-numeric">
                {selectedIds.size} selected
              </span>
            )}
          </div>

          <div className="ts-data-table-toolbar-right">
            {toolbarActions}
            {enableColumnFilters && (
              <button
                type="button"
                aria-pressed={showColumnFilters}
                className={cx(
                  'ts-button ts-button--outline ts-button--sm',
                  showColumnFilters && 'ts-button--active',
                )}
                onClick={() => setShowColumnFilters((prev) => !prev)}
              >
                <FilterIcon size={14} />
                <span>Filters</span>
              </button>
            )}

            {enableColumnVisibility && (
              <div ref={columnsMenuRef} className="ts-data-table-columns-menu-wrap">
                <button
                  type="button"
                  aria-expanded={columnsMenuOpen}
                  aria-haspopup="menu"
                  className="ts-button ts-button--outline ts-button--sm"
                  onClick={() => setColumnsMenuOpen((prev) => !prev)}
                >
                  <ColumnsIcon size={14} />
                  <span>Columns</span>
                </button>

                {columnsMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Toggle column visibility"
                    className="ts-data-table-columns-popover"
                  >
                    {columns
                      .filter((c) => c.hideable !== false)
                      .map((col) => {
                        const visible = columnVisibility[col.id] !== false;
                        return (
                          <label key={col.id} className="ts-data-table-columns-option">
                            <Checkbox
                              checked={visible}
                              onCheckedChange={(checked) => setVisibility(col.id, Boolean(checked))}
                            />
                            <span>{typeof col.header === 'string' ? col.header : col.id}</span>
                          </label>
                        );
                      })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="ts-data-table-scroll">
        <table className="ts-table">
          {caption && <caption className="ts-sr-only">{caption}</caption>}
          <thead className={cx('ts-table-head', stickyHeader && 'ts-table-head--sticky')}>
            <tr>
              {selectionMode !== 'none' && (
                <th scope="col" className="ts-table-header-cell ts-table-cell--checkbox">
                  {selectionMode === 'multiple' ? (
                    <Checkbox
                      aria-label="Select all rows on page"
                      checked={somePageSelected ? 'indeterminate' : allPageSelected}
                      onCheckedChange={toggleSelectAllPage}
                    />
                  ) : (
                    <span className="ts-sr-only">Select</span>
                  )}
                </th>
              )}

              {hasExpandableColumn && (
                <th scope="col" className="ts-table-header-cell ts-table-cell--expand">
                  <span className="ts-sr-only">Expand row</span>
                </th>
              )}

              {visibleColumns.map((col) => {
                const sortEntry = sorting.find((s) => s.id === col.id);
                const ariaSort = col.sortable
                  ? sortEntry
                    ? sortEntry.desc
                      ? 'descending'
                      : 'ascending'
                    : 'none'
                  : undefined;
                const width = columnWidths[col.id] ?? col.width;
                const resizable = enableColumnResizing && col.resizable !== false;

                return (
                  <th
                    key={col.id}
                    scope="col"
                    aria-sort={ariaSort}
                    className={cx(
                      'ts-table-header-cell',
                      col.align === 'right' && 'ts-table-cell--right',
                      col.align === 'center' && 'ts-table-cell--center',
                    )}
                    style={width ? { width: `${width}px`, minWidth: `${width}px` } : undefined}
                  >
                    <div className="ts-table-header-inner">
                      {col.sortable ? (
                        <button
                          type="button"
                          className="ts-table-sort-btn"
                          onClick={(e) => toggleSort(col.id, e.shiftKey)}
                        >
                          <span>{col.header}</span>
                          <span className="ts-table-sort-icon" aria-hidden="true">
                            {!sortEntry && <ArrowUpDownIcon size={13} />}
                            {sortEntry && !sortEntry.desc && <ArrowUpIcon size={13} />}
                            {sortEntry && sortEntry.desc && <ArrowDownIcon size={13} />}
                          </span>
                        </button>
                      ) : (
                        <span>{col.header}</span>
                      )}

                      {resizable && (
                        <button
                          type="button"
                          role="separator"
                          aria-orientation="vertical"
                          aria-label={`Resize ${typeof col.header === 'string' ? col.header : col.id} column`}
                          aria-valuenow={width ?? 160}
                          aria-valuemin={col.minWidth ?? 72}
                          aria-valuemax={col.maxWidth ?? 520}
                          className="ts-table-resizer"
                          onPointerDown={(e) => startResizePointer(e, col)}
                          onKeyDown={(e) => handleResizeKeyDown(e, col)}
                        />
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>

            {showColumnFilters && enableColumnFilters && (
              <tr className="ts-table-filter-row">
                {selectionMode !== 'none' && <td className="ts-table-filter-cell" />}
                {hasExpandableColumn && <td className="ts-table-filter-cell" />}
                {visibleColumns.map((col) => (
                  <td key={col.id} className="ts-table-filter-cell">
                    {col.filterable !== false ? (
                      <input
                        type="search"
                        value={columnFilters[col.id] ?? ''}
                        onChange={(e) => setColumnFilter(col.id, e.target.value)}
                        placeholder={
                          col.filterPlaceholder ??
                          `Filter ${typeof col.header === 'string' ? col.header : col.id}...`
                        }
                        aria-label={`Filter ${typeof col.header === 'string' ? col.header : col.id}`}
                        className="ts-table-column-filter-input"
                      />
                    ) : null}
                  </td>
                ))}
              </tr>
            )}
          </thead>

          <tbody className="ts-table-body">
            {loading ? (
              <tr>
                <td colSpan={totalRenderedCols} className="ts-table-state-cell">
                  <LoadingState mode="skeleton" title="Refreshing dataset..." />
                </td>
              </tr>
            ) : pagedRows.length === 0 ? (
              <tr>
                <td colSpan={totalRenderedCols} className="ts-table-state-cell">
                  {emptyState ?? (
                    <EmptyState
                      size="sm"
                      title="No matching rows"
                      description="Try clearing filters or broadening your search query."
                    />
                  )}
                </td>
              </tr>
            ) : (
              pagedRows.map((row, idx) => renderRowTree(row, idx, 0))
            )}
          </tbody>
        </table>
      </div>

      {pagination && !loading && effectiveTotalRows > 0 && (
        <div className="ts-data-table-footer">
          <div className="ts-data-table-footer-meta ts-numeric">
            <span>
              Showing {Math.min((safePage - 1) * pageSize + 1, effectiveTotalRows)}–
              {Math.min(safePage * pageSize, effectiveTotalRows)} of {effectiveTotalRows}
            </span>
            <label className="ts-data-table-pagesize">
              <span>Rows</span>
              <select
                aria-label="Rows per page"
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="ts-data-table-pagesize-select"
              >
                {pageSizeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} size="sm" />
        </div>
      )}
    </div>
  );
}
