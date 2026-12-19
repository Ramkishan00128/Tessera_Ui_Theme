'use client';

import { useMemo, useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import {
  ChevronRightIcon,
  FileIcon,
  FolderIcon,
  GridIcon,
  ListIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import { EmptyState, ErrorState, LoadingState } from '../feedback/StateViews.tsx';
import { Checkbox } from '../forms/Checkbox.tsx';

export interface FileManagerEntry {
  id: string;
  name: string;
  type: 'folder' | 'file';
  parentId: string | null;
  sizeBytes?: number;
  updatedAt: string;
  mimeType?: string;
  owner?: string;
}

export type FileManagerSortKey = 'name' | 'size' | 'updatedAt';

export interface FileManagerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  entries: readonly FileManagerEntry[];
  currentFolderId?: string | null;
  defaultFolderId?: string | null;
  onFolderChange?: (folderId: string | null) => void;
  selectedIds?: readonly string[];
  onSelectedIdsChange?: (ids: string[]) => void;
  viewMode?: 'grid' | 'list';
  onViewModeChange?: (mode: 'grid' | 'list') => void;
  onCreateFolder?: (parentId: string | null, name: string) => void;
  onDeleteEntries?: (ids: string[]) => void;
  onOpenEntry?: (entry: FileManagerEntry) => void;
  loading?: boolean;
  error?: string | ReactNode;
  onRetry?: () => void;
  toolbarExtra?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

function formatBytes(bytes?: number): string {
  if (bytes === undefined) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileManager({
  entries,
  currentFolderId: controlledFolderId,
  defaultFolderId = null,
  onFolderChange,
  selectedIds: controlledSelected,
  onSelectedIdsChange,
  viewMode: controlledView,
  onViewModeChange,
  onCreateFolder,
  onDeleteEntries,
  onOpenEntry,
  loading = false,
  error,
  onRetry,
  toolbarExtra,
  className,
  ref,
  ...rest
}: FileManagerProps) {
  const [uncontrolledFolderId, setUncontrolledFolderId] = useState<string | null>(defaultFolderId);
  const [uncontrolledSelected, setUncontrolledSelected] = useState<string[]>([]);
  const [uncontrolledView, setUncontrolledView] = useState<'grid' | 'list'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState<FileManagerSortKey>('name');
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const folderId = controlledFolderId !== undefined ? controlledFolderId : uncontrolledFolderId;
  const selectedIds = useMemo(
    () => new Set(controlledSelected ?? uncontrolledSelected),
    [controlledSelected, uncontrolledSelected],
  );
  const viewMode = controlledView ?? uncontrolledView;

  const setFolder = (next: string | null) => {
    if (controlledFolderId === undefined) setUncontrolledFolderId(next);
    onFolderChange?.(next);
  };

  const setSelected = (next: string[]) => {
    if (controlledSelected === undefined) setUncontrolledSelected(next);
    onSelectedIdsChange?.(next);
  };

  const setView = (next: 'grid' | 'list') => {
    if (controlledView === undefined) setUncontrolledView(next);
    onViewModeChange?.(next);
  };

  const entryMap = useMemo(() => {
    const map = new Map<string, FileManagerEntry>();
    for (const item of entries) map.set(item.id, item);
    return map;
  }, [entries]);

  const breadcrumbs = useMemo(() => {
    const trail: FileManagerEntry[] = [];
    let cur = folderId ? entryMap.get(folderId) : undefined;
    const guard = new Set<string>();
    while (cur && !guard.has(cur.id)) {
      guard.add(cur.id);
      trail.unshift(cur);
      cur = cur.parentId ? entryMap.get(cur.parentId) : undefined;
    }
    return trail;
  }, [entryMap, folderId]);

  const visibleEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = entries.filter((entry) => {
      if (q) return entry.name.toLowerCase().includes(q);
      return entry.parentId === folderId;
    });

    return [...list].sort((a, b) => {
      if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
      if (sortKey === 'size') return (b.sizeBytes ?? 0) - (a.sizeBytes ?? 0);
      if (sortKey === 'updatedAt') return b.updatedAt.localeCompare(a.updatedAt);
      return a.name.localeCompare(b.name);
    });
  }, [entries, folderId, searchQuery, sortKey]);

  const inspectedEntry = useMemo(() => {
    if (selectedIds.size !== 1) return null;
    const onlyId = [...selectedIds][0];
    return onlyId ? (entryMap.get(onlyId) ?? null) : null;
  }, [entryMap, selectedIds]);

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected([...next]);
  };

  const handleEntryOpen = (entry: FileManagerEntry) => {
    if (entry.type === 'folder') {
      setFolder(entry.id);
      setSelected([]);
    }
    onOpenEntry?.(entry);
  };

  if (error) {
    return (
      <ErrorState
        title="File repository unavailable"
        description={typeof error === 'string' ? error : 'Unable to read workspace directory.'}
        onRetry={onRetry}
      />
    );
  }

  return (
    <div ref={ref} className={cx('ts-file-manager', className)} {...rest}>
      <div className="ts-file-manager-toolbar">
        <nav aria-label="Folder path" className="ts-file-manager-breadcrumbs">
          <button
            type="button"
            className={cx('ts-file-crumb', folderId === null && 'ts-file-crumb--active')}
            onClick={() => setFolder(null)}
          >
            Root
          </button>
          {breadcrumbs.map((crumb) => (
            <span key={crumb.id} className="ts-file-crumb-segment">
              <ChevronRightIcon size={13} className="ts-file-crumb-sep" />
              <button
                type="button"
                className={cx('ts-file-crumb', crumb.id === folderId && 'ts-file-crumb--active')}
                onClick={() => setFolder(crumb.id)}
              >
                {crumb.name}
              </button>
            </span>
          ))}
        </nav>

        <div className="ts-file-manager-controls">
          <div className="ts-data-table-search">
            <SearchIcon size={14} className="ts-data-table-search-icon" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search files..."
              aria-label="Search files"
              className="ts-data-table-search-input"
            />
          </div>

          <select
            aria-label="Sort files"
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as FileManagerSortKey)}
            className="ts-data-table-pagesize-select"
          >
            <option value="name">Sort: Name</option>
            <option value="size">Sort: Size</option>
            <option value="updatedAt">Sort: Modified</option>
          </select>

          <div className="ts-file-view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              className={cx('ts-file-view-btn', viewMode === 'list' && 'ts-file-view-btn--active')}
              onClick={() => setView('list')}
            >
              <ListIcon size={14} />
            </button>
            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              className={cx('ts-file-view-btn', viewMode === 'grid' && 'ts-file-view-btn--active')}
              onClick={() => setView('grid')}
            >
              <GridIcon size={14} />
            </button>
          </div>

          {onCreateFolder && (
            <button
              type="button"
              className="ts-button ts-button--outline ts-button--sm"
              onClick={() => setCreatingFolder(true)}
            >
              <PlusIcon size={14} />
              <span>New folder</span>
            </button>
          )}

          {onDeleteEntries && selectedIds.size > 0 && (
            <button
              type="button"
              className="ts-button ts-button--outline ts-button--sm"
              onClick={() => {
                onDeleteEntries([...selectedIds]);
                setSelected([]);
              }}
            >
              <TrashIcon size={14} />
              <span>Delete ({selectedIds.size})</span>
            </button>
          )}

          {toolbarExtra}
        </div>
      </div>

      {creatingFolder && onCreateFolder && (
        <form
          className="ts-file-new-folder-bar"
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = newFolderName.trim();
            if (!trimmed) return;
            onCreateFolder(folderId, trimmed);
            setNewFolderName('');
            setCreatingFolder(false);
          }}
        >
          <input
            type="text"
            autoFocus
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="Folder name..."
            aria-label="New folder name"
            className="ts-data-table-search-input"
          />
          <button type="submit" className="ts-button ts-button--primary ts-button--sm">
            Create
          </button>
          <button
            type="button"
            className="ts-button ts-button--ghost ts-button--sm"
            onClick={() => setCreatingFolder(false)}
          >
            Cancel
          </button>
        </form>
      )}

      <div className="ts-file-manager-body">
        <div className="ts-file-manager-main">
          {loading ? (
            <LoadingState mode="skeleton" title="Listing files..." />
          ) : visibleEntries.length === 0 ? (
            <EmptyState
              size="sm"
              title="Folder is empty"
              description="Upload assets or create a subfolder to organize workspace files."
            />
          ) : viewMode === 'grid' ? (
            <div className="ts-file-grid">
              {visibleEntries.map((entry) => {
                const isSelected = selectedIds.has(entry.id);
                return (
                  <div
                    key={entry.id}
                    data-selected={isSelected ? 'true' : undefined}
                    className={cx('ts-file-grid-card', isSelected && 'ts-file-grid-card--selected')}
                  >
                    <div className="ts-file-grid-top">
                      <span className="ts-file-entry-icon" aria-hidden="true">
                        {entry.type === 'folder' ? (
                          <FolderIcon size={20} />
                        ) : (
                          <FileIcon size={20} />
                        )}
                      </span>
                      <Checkbox
                        aria-label={`Select ${entry.name}`}
                        checked={isSelected}
                        onCheckedChange={() => toggleSelect(entry.id)}
                      />
                    </div>
                    <button
                      type="button"
                      className="ts-file-grid-name"
                      onClick={() => handleEntryOpen(entry)}
                    >
                      {entry.name}
                    </button>
                    <div className="ts-file-grid-meta ts-numeric">
                      {entry.type === 'folder' ? 'Folder' : formatBytes(entry.sizeBytes)} ·{' '}
                      {entry.updatedAt}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <table className="ts-table">
              <thead className="ts-table-head">
                <tr>
                  <th className="ts-table-header-cell ts-table-cell--checkbox">
                    <span className="ts-sr-only">Select</span>
                  </th>
                  <th className="ts-table-header-cell">Name</th>
                  <th className="ts-table-header-cell">Owner</th>
                  <th className="ts-table-header-cell ts-table-cell--right">Size</th>
                  <th className="ts-table-header-cell ts-table-cell--right">Modified</th>
                </tr>
              </thead>
              <tbody className="ts-table-body">
                {visibleEntries.map((entry) => {
                  const isSelected = selectedIds.has(entry.id);
                  return (
                    <tr
                      key={entry.id}
                      data-selected={isSelected ? 'true' : undefined}
                      className={cx('ts-table-row', isSelected && 'ts-table-row--selected')}
                    >
                      <td className="ts-table-cell ts-table-cell--checkbox">
                        <Checkbox
                          aria-label={`Select ${entry.name}`}
                          checked={isSelected}
                          onCheckedChange={() => toggleSelect(entry.id)}
                        />
                      </td>
                      <td className="ts-table-cell">
                        <button
                          type="button"
                          className="ts-file-list-open-btn"
                          onClick={() => handleEntryOpen(entry)}
                        >
                          {entry.type === 'folder' ? (
                            <FolderIcon size={15} />
                          ) : (
                            <FileIcon size={15} />
                          )}
                          <span>{entry.name}</span>
                        </button>
                      </td>
                      <td className="ts-table-cell">{entry.owner ?? 'Workspace'}</td>
                      <td className="ts-table-cell ts-table-cell--right ts-numeric">
                        {entry.type === 'folder' ? '—' : formatBytes(entry.sizeBytes)}
                      </td>
                      <td className="ts-table-cell ts-table-cell--right ts-numeric">
                        {entry.updatedAt}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {inspectedEntry && (
          <aside className="ts-file-inspector" aria-label="File inspector">
            <h4 className="ts-file-inspector-title">{inspectedEntry.name}</h4>
            <dl className="ts-file-inspector-meta">
              <div>
                <dt>Kind</dt>
                <dd>
                  {inspectedEntry.type === 'folder'
                    ? 'Directory'
                    : (inspectedEntry.mimeType ?? 'File')}
                </dd>
              </div>
              <div>
                <dt>Size</dt>
                <dd className="ts-numeric">{formatBytes(inspectedEntry.sizeBytes)}</dd>
              </div>
              <div>
                <dt>Updated</dt>
                <dd className="ts-numeric">{inspectedEntry.updatedAt}</dd>
              </div>
              <div>
                <dt>Owner</dt>
                <dd>{inspectedEntry.owner ?? 'Workspace'}</dd>
              </div>
            </dl>
          </aside>
        )}
      </div>
    </div>
  );
}
