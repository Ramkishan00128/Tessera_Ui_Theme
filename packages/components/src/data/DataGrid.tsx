'use client';

import {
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
  type UIEvent,
} from 'react';
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ColumnsIcon,
  SearchIcon,
} from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import { EmptyState, ErrorState, LoadingState } from '../feedback/StateViews.tsx';
import { Checkbox } from '../forms/Checkbox.tsx';
import type { DataTableSortState } from './DataTable.tsx';

export interface DataGridColumn<TData> {
  id: string;
  header: ReactNode;
  accessorKey?: keyof TData;
  accessorFn?: (row: TData) => unknown;
  cell?: (ctx: { row: TData; value: unknown; rowIndex: number }) => ReactNode;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  sortable?: boolean;
  editable?: boolean;
  pinned?: 'left';
  align?: 'left' | 'center' | 'right';
  numeric?: boolean;
}

export interface DataGridProps<TData> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  data: readonly TData[];
  columns: readonly DataGridColumn<TData>[];
  getRowId?: (row: TData, index: number) => string;
  height?: number;
  rowHeight?: number;
  overscan?: number;
  searchable?: boolean;
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedRowIds?: readonly string[];
  onSelectedRowIdsChange?: (ids: string[]) => void;
  onCellEdit?: (rowId: string, columnId: string, nextValue: string, row: TData) => void;
  loading?: boolean;
  error?: string | ReactNode;
  onRetry?: () => void;
  emptyState?: ReactNode;
  enableColumnVisibility?: boolean;
  toolbarActions?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

function getGridCellValue<TData>(row: TData, col: DataGridColumn<TData>): unknown {
  if (col.accessorFn) return col.accessorFn(row);
  if (col.accessorKey !== undefined) {
    return (row as Record<string, unknown>)[String(col.accessorKey)];
  }
  return (row as Record<string, unknown>)[col.id];
}

export function DataGrid<TData>({
  data,
  columns,
  getRowId,
  height = 420,
  rowHeight = 44,
  overscan = 6,
  searchable = true,
  selectionMode = 'multiple',
  selectedRowIds: controlledSelected,
  onSelectedRowIdsChange,
  onCellEdit,
  loading = false,
  error,
  onRetry,
  emptyState,
  enableColumnVisibility = true,
  toolbarActions,
  className,
  ref,
  ...rest
}: DataGridProps<TData>) {
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(height);
  const [searchQuery, setSearchQuery] = useState('');
  const [sorting, setSorting] = useState<DataTableSortState[]>([]);
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>({});
  const [uncontrolledSelected, setUncontrolledSelected] = useState<string[]>([]);
  const [focusedCell, setFocusedCell] = useState<{ row: number; col: number }>({ row: 0, col: 0 });
  const [editingCell, setEditingCell] = useState<{
    rowId: string;
    rowIndex: number;
    colId: string;
    value: string;
  } | null>(null);
  const [columnsOpen, setColumnsOpen] = useState(false);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const cellRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const dragCleanupRef = useRef<(() => void) | null>(null);

  const selectedIds = useMemo(
    () => new Set(controlledSelected ?? uncontrolledSelected),
    [controlledSelected, uncontrolledSelected],
  );

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => {
      if (el.clientHeight > 0) setViewportHeight(el.clientHeight);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(measure);
    obs.observe(el);
    return () => obs.disconnect();
  }, [height]);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      dragCleanupRef.current = null;
    };
  }, []);

  const visibleColumns = useMemo(
    () => columns.filter((c) => columnVisibility[c.id] !== false),
    [columnVisibility, columns],
  );

  const resolveRowId = useCallback(
    (row: TData, idx: number): string => {
      if (getRowId) return getRowId(row, idx);
      const r = row as Record<string, unknown>;
      if (r.id !== undefined && r.id !== null) return String(r.id);
      return `grid-row-${idx}`;
    },
    [getRowId],
  );

  const filteredData = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return data;
    return data.filter((row) =>
      columns.some((col) => {
        const val = getGridCellValue(row, col);
        return val !== null && val !== undefined && String(val).toLowerCase().includes(q);
      }),
    );
  }, [columns, data, searchQuery]);

  const sortedData = useMemo(() => {
    if (sorting.length === 0) return filteredData;
    const copy = [...filteredData];
    copy.sort((a, b) => {
      for (const s of sorting) {
        const col = columns.find((c) => c.id === s.id);
        if (!col) continue;
        const va = getGridCellValue(a, col);
        const vb = getGridCellValue(b, col);
        if (va === vb) continue;
        if (va === null || va === undefined) return s.desc ? 1 : -1;
        if (vb === null || vb === undefined) return s.desc ? -1 : 1;
        const cmp =
          typeof va === 'number' && typeof vb === 'number'
            ? va - vb
            : String(va).localeCompare(String(vb), undefined, { numeric: true });
        if (cmp !== 0) return s.desc ? -cmp : cmp;
      }
      return 0;
    });
    return copy;
  }, [columns, filteredData, sorting]);

  const { startRow, visibleRows } = useMemo(() => {
    if (sortedData.length === 0) {
      return { startRow: 0, visibleRows: [] as Array<{ row: TData; index: number }> };
    }
    const rawStart = Math.floor(scrollTop / rowHeight);
    const visibleCount = Math.ceil(viewportHeight / rowHeight);
    const start = Math.max(0, rawStart - overscan);
    const end = Math.min(sortedData.length - 1, rawStart + visibleCount + overscan);
    const slice: Array<{ row: TData; index: number }> = [];
    for (let i = start; i <= end; i += 1) {
      const row = sortedData[i];
      if (row !== undefined) slice.push({ row, index: i });
    }
    return { startRow: start, visibleRows: slice };
  }, [overscan, rowHeight, scrollTop, sortedData, viewportHeight]);

  const setSelected = useCallback(
    (next: string[]) => {
      if (controlledSelected === undefined) setUncontrolledSelected(next);
      onSelectedRowIdsChange?.(next);
    },
    [controlledSelected, onSelectedRowIdsChange],
  );

  const toggleSelectRow = useCallback(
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

  const toggleSort = useCallback((colId: string) => {
    setSorting((prev) => {
      const existing = prev.find((s) => s.id === colId);
      if (!existing) return [{ id: colId, desc: false }];
      if (!existing.desc) return [{ id: colId, desc: true }];
      return [];
    });
  }, []);

  const gridColsTemplate = useMemo(() => {
    const parts: string[] = [];
    if (selectionMode !== 'none') parts.push('42px');
    for (const col of visibleColumns) {
      const w = columnWidths[col.id] ?? col.width ?? 160;
      parts.push(`${w}px`);
    }
    return parts.join(' ');
  }, [columnWidths, selectionMode, visibleColumns]);

  const focusCellAt = useCallback(
    (rowIdx: number, colIdx: number) => {
      if (sortedData.length === 0 || visibleColumns.length === 0) return;
      const clampedRow = Math.max(0, Math.min(sortedData.length - 1, rowIdx));
      const clampedCol = Math.max(0, Math.min(visibleColumns.length - 1, colIdx));
      setFocusedCell({ row: clampedRow, col: clampedCol });

      const el = viewportRef.current;
      if (el) {
        const top = clampedRow * rowHeight;
        const bottom = top + rowHeight;
        if (top < el.scrollTop) {
          el.scrollTop = top;
          setScrollTop(top);
        } else if (bottom > el.scrollTop + viewportHeight) {
          const next = Math.max(0, bottom - viewportHeight);
          el.scrollTop = next;
          setScrollTop(next);
        }
      }

      const cellKey = `${clampedRow}:${clampedCol}`;
      cellRefs.current.get(cellKey)?.focus();
    },
    [rowHeight, sortedData.length, viewportHeight, visibleColumns.length],
  );

  const startEditing = useCallback(
    (row: TData, rowIdx: number, col: DataGridColumn<TData>) => {
      if (!col.editable) return;
      const rowId = resolveRowId(row, rowIdx);
      const val = getGridCellValue(row, col);
      setEditingCell({
        rowId,
        rowIndex: rowIdx,
        colId: col.id,
        value: val === null || val === undefined ? '' : String(val),
      });
    },
    [resolveRowId],
  );

  const commitEdit = useCallback(
    (row: TData) => {
      if (!editingCell) return;
      onCellEdit?.(editingCell.rowId, editingCell.colId, editingCell.value, row);
      setEditingCell(null);
    },
    [editingCell, onCellEdit],
  );

  const handleCellKeyDown = useCallback(
    (
      event: KeyboardEvent<HTMLDivElement>,
      row: TData,
      rowIdx: number,
      col: DataGridColumn<TData>,
      colIdx: number,
    ) => {
      const isEditingThis = editingCell?.rowIndex === rowIdx && editingCell?.colId === col.id;
      if (isEditingThis) return;

      const pageStep = Math.max(1, Math.floor(viewportHeight / rowHeight));
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        focusCellAt(rowIdx, colIdx + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        focusCellAt(rowIdx, colIdx - 1);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        focusCellAt(rowIdx + 1, colIdx);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        focusCellAt(rowIdx - 1, colIdx);
      } else if (event.key === 'Home') {
        event.preventDefault();
        focusCellAt(rowIdx, 0);
      } else if (event.key === 'End') {
        event.preventDefault();
        focusCellAt(rowIdx, visibleColumns.length - 1);
      } else if (event.key === 'PageDown') {
        event.preventDefault();
        focusCellAt(rowIdx + pageStep, colIdx);
      } else if (event.key === 'PageUp') {
        event.preventDefault();
        focusCellAt(rowIdx - pageStep, colIdx);
      } else if ((event.key === 'Enter' || event.key === 'F2') && col.editable) {
        event.preventDefault();
        startEditing(row, rowIdx, col);
      } else if (event.key === ' ' && selectionMode !== 'none') {
        event.preventDefault();
        toggleSelectRow(resolveRowId(row, rowIdx));
      }
    },
    [
      editingCell,
      focusCellAt,
      resolveRowId,
      rowHeight,
      selectionMode,
      startEditing,
      toggleSelectRow,
      viewportHeight,
      visibleColumns.length,
    ],
  );

  const startResizePointer = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>, col: DataGridColumn<TData>) => {
      event.preventDefault();
      event.stopPropagation();
      const startX = event.clientX;
      const base = columnWidths[col.id] ?? col.width ?? 160;
      const minW = col.minWidth ?? 80;
      const maxW = col.maxWidth ?? 520;

      const onMove = (e: PointerEvent) => {
        const next = Math.max(minW, Math.min(maxW, base + (e.clientX - startX)));
        setColumnWidths((prev) => ({ ...prev, [col.id]: next }));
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
    [columnWidths],
  );

  const handleScroll = useCallback((event: UIEvent<HTMLDivElement>) => {
    setScrollTop(event.currentTarget.scrollTop);
  }, []);

  if (error) {
    return (
      <ErrorState
        title="DataGrid failed to render"
        description={typeof error === 'string' ? error : 'Unable to load grid dataset.'}
        onRetry={onRetry}
      />
    );
  }

  return (
    <div ref={ref} className={cx('ts-data-grid', className)} {...rest}>
      <div className="ts-data-table-toolbar">
        <div className="ts-data-table-toolbar-left">
          {searchable && (
            <div className="ts-data-table-search">
              <SearchIcon size={14} className="ts-data-table-search-icon" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter grid rows..."
                aria-label="Filter grid rows"
                className="ts-data-table-search-input"
              />
            </div>
          )}
          <span className="ts-data-grid-count ts-numeric">
            {sortedData.length.toLocaleString()} rows · {visibleColumns.length} cols
          </span>
        </div>

        <div className="ts-data-table-toolbar-right">
          {toolbarActions}
          {enableColumnVisibility && (
            <div className="ts-data-table-columns-menu-wrap">
              <button
                type="button"
                aria-expanded={columnsOpen}
                className="ts-button ts-button--outline ts-button--sm"
                onClick={() => setColumnsOpen((prev) => !prev)}
              >
                <ColumnsIcon size={14} />
                <span>Columns</span>
              </button>
              {columnsOpen && (
                <div
                  role="menu"
                  aria-label="Grid columns"
                  className="ts-data-table-columns-popover"
                >
                  {columns.map((col) => (
                    <label key={col.id} className="ts-data-table-columns-option">
                      <Checkbox
                        checked={columnVisibility[col.id] !== false}
                        onCheckedChange={(checked) =>
                          setColumnVisibility((prev) => ({ ...prev, [col.id]: Boolean(checked) }))
                        }
                      />
                      <span>{typeof col.header === 'string' ? col.header : col.id}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingState mode="skeleton" title="Hydrating data grid..." />
      ) : sortedData.length === 0 ? (
        (emptyState ?? (
          <EmptyState
            size="sm"
            title="No rows in grid"
            description="No records matched the active filter."
          />
        ))
      ) : (
        <div
          ref={viewportRef}
          role="grid"
          aria-rowcount={sortedData.length + 1}
          aria-colcount={visibleColumns.length + (selectionMode !== 'none' ? 1 : 0)}
          aria-multiselectable={selectionMode === 'multiple' || undefined}
          data-virtual-start={startRow}
          className="ts-data-grid-viewport"
          style={{ height: `${height}px` }}
          onScroll={handleScroll}
        >
          <div
            role="row"
            aria-rowindex={1}
            className="ts-data-grid-header"
            style={{ gridTemplateColumns: gridColsTemplate }}
          >
            {selectionMode !== 'none' && (
              <div role="columnheader" className="ts-data-grid-hcell ts-table-cell--checkbox">
                <span className="ts-sr-only">Selection</span>
              </div>
            )}

            {visibleColumns.map((col) => {
              const sortEntry = sorting.find((s) => s.id === col.id);
              const w = columnWidths[col.id] ?? col.width ?? 160;
              return (
                <div
                  key={col.id}
                  role="columnheader"
                  aria-sort={
                    col.sortable
                      ? sortEntry
                        ? sortEntry.desc
                          ? 'descending'
                          : 'ascending'
                        : 'none'
                      : undefined
                  }
                  className={cx(
                    'ts-data-grid-hcell',
                    col.pinned === 'left' && 'ts-data-grid-cell--pinned',
                  )}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      className="ts-table-sort-btn"
                      onClick={() => toggleSort(col.id)}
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

                  <button
                    type="button"
                    role="separator"
                    aria-orientation="vertical"
                    aria-label={`Resize ${typeof col.header === 'string' ? col.header : col.id}`}
                    aria-valuenow={w}
                    className="ts-table-resizer"
                    onPointerDown={(e) => startResizePointer(e, col)}
                  />
                </div>
              );
            })}
          </div>

          <div
            className="ts-data-grid-body"
            style={{ height: `${sortedData.length * rowHeight}px` }}
          >
            {visibleRows.map(({ row, index }) => {
              const rowId = resolveRowId(row, index);
              const isSelected = selectedIds.has(rowId);
              return (
                <div
                  key={rowId}
                  role="row"
                  aria-rowindex={index + 2}
                  aria-selected={isSelected || undefined}
                  data-row-index={index}
                  className={cx('ts-data-grid-row', isSelected && 'ts-data-grid-row--selected')}
                  style={{
                    height: `${rowHeight}px`,
                    gridTemplateColumns: gridColsTemplate,
                    transform: `translate3d(0, ${index * rowHeight}px, 0)`,
                  }}
                >
                  {selectionMode !== 'none' && (
                    <div role="gridcell" className="ts-data-grid-cell ts-table-cell--checkbox">
                      <Checkbox
                        aria-label={`Select row ${index + 1}`}
                        checked={isSelected}
                        onCheckedChange={() => toggleSelectRow(rowId)}
                      />
                    </div>
                  )}

                  {visibleColumns.map((col, colIdx) => {
                    const val = getGridCellValue(row, col);
                    const isFocused = focusedCell.row === index && focusedCell.col === colIdx;
                    const isEditing =
                      editingCell?.rowIndex === index && editingCell?.colId === col.id;

                    return (
                      <div
                        key={col.id}
                        ref={(el) => {
                          const key = `${index}:${colIdx}`;
                          if (el) cellRefs.current.set(key, el);
                          else cellRefs.current.delete(key);
                        }}
                        role="gridcell"
                        tabIndex={isFocused ? 0 : -1}
                        className={cx(
                          'ts-data-grid-cell',
                          col.pinned === 'left' && 'ts-data-grid-cell--pinned',
                          col.align === 'right' && 'ts-table-cell--right',
                          col.align === 'center' && 'ts-table-cell--center',
                          col.numeric && 'ts-numeric',
                          isFocused && 'ts-data-grid-cell--focused',
                        )}
                        onFocus={() => setFocusedCell({ row: index, col: colIdx })}
                        onDoubleClick={() => startEditing(row, index, col)}
                        onKeyDown={(e) => handleCellKeyDown(e, row, index, col, colIdx)}
                      >
                        {isEditing ? (
                          <input
                            type="text"
                            autoFocus
                            value={editingCell.value}
                            aria-label={`Edit ${typeof col.header === 'string' ? col.header : col.id}`}
                            className="ts-data-grid-editor"
                            onChange={(e) =>
                              setEditingCell((prev) =>
                                prev ? { ...prev, value: e.target.value } : null,
                              )
                            }
                            onBlur={() => commitEdit(row)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                commitEdit(row);
                                focusCellAt(index, colIdx);
                              } else if (e.key === 'Escape') {
                                e.preventDefault();
                                setEditingCell(null);
                                focusCellAt(index, colIdx);
                              }
                            }}
                          />
                        ) : col.cell ? (
                          col.cell({ row, value: val, rowIndex: index })
                        ) : (
                          (val as ReactNode)
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
