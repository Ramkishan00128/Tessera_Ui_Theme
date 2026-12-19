'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import {
  CheckIcon,
  ChevronRightIcon,
  FileIcon,
  FolderIcon,
  FolderOpenIcon,
  MinusIcon,
  SearchIcon,
} from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import { EmptyState, LoadingState } from '../feedback/StateViews.tsx';
import { Spinner } from '../feedback/Spinner.tsx';

export interface TreeNodeData {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
  hasChildren?: boolean;
  children?: readonly TreeNodeData[];
  meta?: ReactNode;
}

interface FlattenedTreeNode {
  node: TreeNodeData;
  depth: number;
  parentId: string | null;
  hasBranch: boolean;
  isExpanded: boolean;
  childIds: string[];
}

export interface TreeViewProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  nodes: readonly TreeNodeData[];
  selectedIds?: readonly string[];
  defaultSelectedIds?: readonly string[];
  onSelectedIdsChange?: (ids: string[]) => void;
  expandedIds?: readonly string[];
  defaultExpandedIds?: readonly string[];
  onExpandedIdsChange?: (ids: string[]) => void;
  checkedIds?: readonly string[];
  defaultCheckedIds?: readonly string[];
  onCheckedIdsChange?: (ids: string[]) => void;
  multiSelect?: boolean;
  checkable?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  onLoadChildren?: (node: TreeNodeData) => Promise<readonly TreeNodeData[]>;
  loading?: boolean;
  emptyState?: ReactNode;
  onNodeActivate?: (node: TreeNodeData) => void;
  ref?: Ref<HTMLDivElement>;
}

function collectDescendantIds(node: TreeNodeData, map: Map<string, TreeNodeData>): string[] {
  const result: string[] = [];
  const children = node.children ?? [];
  for (const child of children) {
    const resolved = map.get(child.id) ?? child;
    result.push(resolved.id);
    result.push(...collectDescendantIds(resolved, map));
  }
  return result;
}

function matchesTreeFilter(node: TreeNodeData, query: string): boolean {
  if (!query) return true;
  if (node.label.toLowerCase().includes(query)) return true;
  if (node.description?.toLowerCase().includes(query)) return true;
  return Boolean(node.children?.some((child) => matchesTreeFilter(child, query)));
}

export function TreeView({
  nodes,
  selectedIds: controlledSelected,
  defaultSelectedIds = [],
  onSelectedIdsChange,
  expandedIds: controlledExpanded,
  defaultExpandedIds = [],
  onExpandedIdsChange,
  checkedIds: controlledChecked,
  defaultCheckedIds = [],
  onCheckedIdsChange,
  multiSelect = false,
  checkable = false,
  searchable = false,
  searchPlaceholder = 'Filter tree...',
  onLoadChildren,
  loading = false,
  emptyState,
  onNodeActivate,
  className,
  ref,
  ...rest
}: TreeViewProps) {
  const [uncontrolledSelected, setUncontrolledSelected] = useState<string[]>(() => [
    ...defaultSelectedIds,
  ]);
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState<string[]>(() => [
    ...defaultExpandedIds,
  ]);
  const [uncontrolledChecked, setUncontrolledChecked] = useState<string[]>(() => [
    ...defaultCheckedIds,
  ]);
  const [loadedChildren, setLoadedChildren] = useState<Record<string, readonly TreeNodeData[]>>({});
  const [loadingNodeIds, setLoadingNodeIds] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [focusedId, setFocusedId] = useState<string | null>(nodes[0]?.id ?? null);

  const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const selectedIds = useMemo(
    () => new Set(controlledSelected ?? uncontrolledSelected),
    [controlledSelected, uncontrolledSelected],
  );
  const expandedIds = useMemo(
    () => new Set(controlledExpanded ?? uncontrolledExpanded),
    [controlledExpanded, uncontrolledExpanded],
  );
  const checkedIds = useMemo(
    () => new Set(controlledChecked ?? uncontrolledChecked),
    [controlledChecked, uncontrolledChecked],
  );

  const setSelected = useCallback(
    (next: string[]) => {
      if (controlledSelected === undefined) setUncontrolledSelected(next);
      onSelectedIdsChange?.(next);
    },
    [controlledSelected, onSelectedIdsChange],
  );

  const setExpanded = useCallback(
    (next: string[]) => {
      if (controlledExpanded === undefined) setUncontrolledExpanded(next);
      onExpandedIdsChange?.(next);
    },
    [controlledExpanded, onExpandedIdsChange],
  );

  const setChecked = useCallback(
    (next: string[]) => {
      if (controlledChecked === undefined) setUncontrolledChecked(next);
      onCheckedIdsChange?.(next);
    },
    [controlledChecked, onCheckedIdsChange],
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const resolvedTree = useMemo(() => {
    const map = new Map<string, TreeNodeData>();
    const hydrate = (list: readonly TreeNodeData[]): TreeNodeData[] =>
      list.map((node) => {
        const extraChildren = loadedChildren[node.id];
        const children = extraChildren ?? node.children;
        const hydrated: TreeNodeData = children ? { ...node, children: hydrate(children) } : node;
        map.set(hydrated.id, hydrated);
        return hydrated;
      });
    return { roots: hydrate(nodes), map };
  }, [loadedChildren, nodes]);

  const flatNodes = useMemo(() => {
    const out: FlattenedTreeNode[] = [];
    const walk = (list: readonly TreeNodeData[], depth: number, parentId: string | null) => {
      for (const node of list) {
        if (normalizedQuery && !matchesTreeFilter(node, normalizedQuery)) {
          continue;
        }
        const children = node.children ?? [];
        const hasBranch = Boolean(node.hasChildren || children.length > 0);
        const isExpanded = normalizedQuery
          ? children.some((child) => matchesTreeFilter(child, normalizedQuery))
          : expandedIds.has(node.id);
        out.push({
          node,
          depth,
          parentId,
          hasBranch,
          isExpanded,
          childIds: children.map((c) => c.id),
        });
        if (isExpanded && children.length > 0) {
          walk(children, depth + 1, node.id);
        }
      }
    };
    walk(resolvedTree.roots, 1, null);
    return out;
  }, [expandedIds, normalizedQuery, resolvedTree.roots]);

  const toggleExpand = useCallback(
    async (item: FlattenedTreeNode) => {
      if (!item.hasBranch || item.node.disabled) return;
      const isCurrentlyExpanded = expandedIds.has(item.node.id);

      if (isCurrentlyExpanded) {
        setExpanded([...expandedIds].filter((id) => id !== item.node.id));
        return;
      }

      if (
        onLoadChildren &&
        !loadedChildren[item.node.id] &&
        (!item.node.children || item.node.children.length === 0)
      ) {
        setLoadingNodeIds((prev) => ({ ...prev, [item.node.id]: true }));
        try {
          const children = await onLoadChildren(item.node);
          if (!mountedRef.current) return;
          setLoadedChildren((prev) => ({ ...prev, [item.node.id]: children }));
        } finally {
          if (mountedRef.current) {
            setLoadingNodeIds((prev) => ({ ...prev, [item.node.id]: false }));
          }
        }
      }

      setExpanded([...expandedIds, item.node.id]);
    },
    [expandedIds, loadedChildren, onLoadChildren, setExpanded],
  );

  const toggleSelect = useCallback(
    (node: TreeNodeData) => {
      if (node.disabled) return;
      if (multiSelect) {
        const next = new Set(selectedIds);
        if (next.has(node.id)) next.delete(node.id);
        else next.add(node.id);
        setSelected([...next]);
      } else {
        setSelected([node.id]);
      }
      onNodeActivate?.(node);
    },
    [multiSelect, onNodeActivate, selectedIds, setSelected],
  );

  const getCheckState = useCallback(
    (node: TreeNodeData): 'checked' | 'indeterminate' | 'unchecked' => {
      const descendants = collectDescendantIds(node, resolvedTree.map);
      if (descendants.length === 0) {
        return checkedIds.has(node.id) ? 'checked' : 'unchecked';
      }
      let checkedCount = 0;
      for (const id of descendants) {
        if (checkedIds.has(id)) checkedCount += 1;
      }
      if (checkedCount === 0 && !checkedIds.has(node.id)) return 'unchecked';
      if (checkedCount === descendants.length) return 'checked';
      return 'indeterminate';
    },
    [checkedIds, resolvedTree.map],
  );

  const toggleCheck = useCallback(
    (node: TreeNodeData) => {
      if (node.disabled) return;
      const currentState = getCheckState(node);
      const next = new Set(checkedIds);
      const descendants = collectDescendantIds(node, resolvedTree.map);
      const shouldCheck = currentState !== 'checked';

      if (shouldCheck) {
        next.add(node.id);
        for (const id of descendants) next.add(id);
      } else {
        next.delete(node.id);
        for (const id of descendants) next.delete(id);
      }
      setChecked([...next]);
    },
    [checkedIds, getCheckState, resolvedTree.map, setChecked],
  );

  const focusNode = useCallback((id: string) => {
    setFocusedId(id);
    const el = itemRefs.current.get(id);
    el?.focus();
  }, []);

  const handleItemKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>, item: FlattenedTreeNode, index: number) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        const next = flatNodes[index + 1];
        if (next) focusNode(next.node.id);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        const prev = flatNodes[index - 1];
        if (prev) focusNode(prev.node.id);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        if (item.hasBranch && !item.isExpanded) {
          void toggleExpand(item);
        } else if (item.isExpanded && item.childIds.length > 0) {
          const firstChild = item.childIds[0];
          if (firstChild) focusNode(firstChild);
        }
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        if (item.hasBranch && item.isExpanded) {
          void toggleExpand(item);
        } else if (item.parentId) {
          focusNode(item.parentId);
        }
      } else if (event.key === 'Home') {
        event.preventDefault();
        const first = flatNodes[0];
        if (first) focusNode(first.node.id);
      } else if (event.key === 'End') {
        event.preventDefault();
        const last = flatNodes[flatNodes.length - 1];
        if (last) focusNode(last.node.id);
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (checkable && event.key === ' ') {
          toggleCheck(item.node);
        } else {
          toggleSelect(item.node);
        }
      } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const char = event.key.toLowerCase();
        const ordered = [...flatNodes.slice(index + 1), ...flatNodes.slice(0, index + 1)];
        const match = ordered.find((candidate) =>
          candidate.node.label.toLowerCase().startsWith(char),
        );
        if (match) focusNode(match.node.id);
      }
    },
    [checkable, flatNodes, focusNode, toggleCheck, toggleExpand, toggleSelect],
  );

  if (loading) {
    return <LoadingState mode="skeleton" title="Loading hierarchy..." />;
  }

  return (
    <div ref={ref} className={cx('ts-tree-root', className)} {...rest}>
      {searchable && (
        <div className="ts-tree-search">
          <SearchIcon size={14} className="ts-tree-search-icon" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="ts-tree-search-input"
          />
        </div>
      )}

      {flatNodes.length === 0 ? (
        (emptyState ?? (
          <EmptyState
            size="sm"
            title="No matching nodes"
            description="Try clearing your search filter to see the full tree."
          />
        ))
      ) : (
        <div role="tree" aria-multiselectable={multiSelect || undefined} className="ts-tree">
          {flatNodes.map((item, idx) => {
            const isSelected = selectedIds.has(item.node.id);
            const isLoading = Boolean(loadingNodeIds[item.node.id]);
            const checkState = checkable ? getCheckState(item.node) : 'unchecked';
            const isFocusable =
              focusedId === item.node.id ||
              (!flatNodes.some((n) => n.node.id === focusedId) && idx === 0);

            return (
              <div
                key={item.node.id}
                ref={(el) => {
                  if (el) itemRefs.current.set(item.node.id, el);
                  else itemRefs.current.delete(item.node.id);
                }}
                role="treeitem"
                aria-level={item.depth}
                aria-expanded={item.hasBranch ? item.isExpanded : undefined}
                aria-selected={isSelected}
                aria-disabled={item.node.disabled || undefined}
                tabIndex={isFocusable ? 0 : -1}
                data-selected={isSelected ? 'true' : undefined}
                className={cx(
                  'ts-tree-item',
                  isSelected && 'ts-tree-item--selected',
                  item.node.disabled && 'ts-tree-item--disabled',
                )}
                style={{ paddingInlineStart: `${0.5 + (item.depth - 1) * 1.15}rem` }}
                onFocus={() => setFocusedId(item.node.id)}
                onKeyDown={(event) => handleItemKeyDown(event, item, idx)}
                onClick={() => toggleSelect(item.node)}
              >
                {item.hasBranch ? (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={
                      item.isExpanded ? `Collapse ${item.node.label}` : `Expand ${item.node.label}`
                    }
                    className={cx('ts-tree-toggle', item.isExpanded && 'ts-tree-toggle--open')}
                    onClick={(event) => {
                      event.stopPropagation();
                      void toggleExpand(item);
                    }}
                  >
                    {isLoading ? <Spinner size="xs" /> : <ChevronRightIcon size={14} />}
                  </button>
                ) : (
                  <span className="ts-tree-toggle-spacer" aria-hidden="true" />
                )}

                {checkable && (
                  <button
                    type="button"
                    tabIndex={-1}
                    role="checkbox"
                    aria-checked={
                      checkState === 'indeterminate' ? 'mixed' : checkState === 'checked'
                    }
                    aria-label={`Check ${item.node.label}`}
                    className={cx(
                      'ts-tree-checkbox',
                      checkState !== 'unchecked' && 'ts-tree-checkbox--active',
                    )}
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleCheck(item.node);
                    }}
                  >
                    {checkState === 'checked' && <CheckIcon size={12} />}
                    {checkState === 'indeterminate' && <MinusIcon size={12} />}
                  </button>
                )}

                <span className="ts-tree-icon" aria-hidden="true">
                  {item.node.icon ??
                    (item.hasBranch ? (
                      item.isExpanded ? (
                        <FolderOpenIcon size={15} />
                      ) : (
                        <FolderIcon size={15} />
                      )
                    ) : (
                      <FileIcon size={14} />
                    ))}
                </span>

                <span className="ts-tree-label">{item.node.label}</span>
                {item.node.description && (
                  <span className="ts-tree-desc">{item.node.description}</span>
                )}
                {item.node.meta && <span className="ts-tree-meta">{item.node.meta}</span>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
