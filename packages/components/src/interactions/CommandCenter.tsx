'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { CommandIcon, SearchIcon, CloseIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import { Dialog, DialogContent, DialogTitle } from '../overlays/Dialog.tsx';

export interface CommandCenterScope {
  id: string;
  label: string;
}

export interface CommandCenterAction {
  id: string;
  title: string;
  subtitle?: string;
  scope: string;
  category?: string;
  shortcut?: string[];
  keywords?: string[];
  pinned?: boolean;
  recent?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  preview?: ReactNode;
  onSelect?: () => void;
}

export interface CommandCenterProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  actions: readonly CommandCenterAction[];
  scopes?: readonly CommandCenterScope[];
  activeScope?: string;
  defaultScope?: string;
  onScopeChange?: (scope: string) => void;
  query?: string;
  onQueryChange?: (query: string) => void;
  onActionSelect?: (action: CommandCenterAction) => void;
  placeholder?: string;
  showPreview?: boolean;
  emptyText?: string;
  ref?: Ref<HTMLDivElement>;
}

export function CommandCenter({
  actions,
  scopes = [{ id: 'all', label: 'All' }],
  activeScope: controlledScope,
  defaultScope = 'all',
  onScopeChange,
  query: controlledQuery,
  onQueryChange,
  onActionSelect,
  placeholder = 'Search commands, files, or navigation...',
  showPreview = true,
  emptyText = 'No commands matched your query.',
  className,
  ref,
  ...rest
}: CommandCenterProps) {
  const [uncontrolledScope, setUncontrolledScope] = useState(defaultScope);
  const [uncontrolledQuery, setUncontrolledQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const scope = controlledScope ?? uncontrolledScope;
  const query = controlledQuery ?? uncontrolledQuery;

  const setScope = useCallback(
    (next: string) => {
      if (controlledScope === undefined) setUncontrolledScope(next);
      onScopeChange?.(next);
      setActiveIndex(0);
    },
    [controlledScope, onScopeChange],
  );

  const setQuery = useCallback(
    (next: string) => {
      if (controlledQuery === undefined) setUncontrolledQuery(next);
      onQueryChange?.(next);
      setActiveIndex(0);
    },
    [controlledQuery, onQueryChange],
  );

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return actions.filter((action) => {
      if (scope !== 'all' && action.scope !== scope) return false;
      if (!q) return true;
      const haystack = [
        action.title,
        action.subtitle ?? '',
        action.category ?? '',
        ...(action.keywords ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [actions, query, scope]);

  const clampedIndex =
    filteredActions.length === 0 ? -1 : Math.min(activeIndex, filteredActions.length - 1);
  const activeAction = clampedIndex >= 0 ? filteredActions[clampedIndex] : undefined;

  const triggerAction = useCallback(
    (action: CommandCenterAction) => {
      if (action.disabled) return;
      action.onSelect?.();
      onActionSelect?.(action);
    },
    [onActionSelect],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (filteredActions.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filteredActions.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (filteredActions.length > 0) {
        setActiveIndex((prev) => (prev - 1 + filteredActions.length) % filteredActions.length);
      }
    } else if (event.key === 'Enter' && activeAction) {
      event.preventDefault();
      triggerAction(activeAction);
    } else if (event.key === 'Backspace' && !query && scope !== 'all') {
      event.preventDefault();
      setScope('all');
    }
  };

  return (
    <div ref={ref} className={cx('ts-command-center', className)} {...rest}>
      <div className="ts-command-center-top">
        <div className="ts-command-center-scopes" role="tablist" aria-label="Command scopes">
          {scopes.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={scope === s.id}
              className={cx(
                'ts-command-center-scope',
                scope === s.id && 'ts-command-center-scope--active',
              )}
              onClick={() => setScope(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="ts-command-center-input-row">
          <SearchIcon size={16} className="ts-command-input-icon" />
          {scope !== 'all' && (
            <span className="ts-command-center-scope-chip">
              <span>{scopes.find((s) => s.id === scope)?.label ?? scope}</span>
              <button
                type="button"
                aria-label="Clear scope filter"
                className="ts-command-center-scope-clear"
                onClick={() => setScope('all')}
              >
                <CloseIcon size={11} />
              </button>
            </span>
          )}
          <input
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="ts-command-center-listbox"
            aria-activedescendant={activeAction ? `cmd-center-${activeAction.id}` : undefined}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="ts-command-center-input"
          />
          <kbd className="ts-kbd ts-kbd--sm">
            <CommandIcon size={11} />K
          </kbd>
        </div>
      </div>

      <div className="ts-command-center-body">
        <div
          id="ts-command-center-listbox"
          role="listbox"
          aria-label="Matching commands"
          className="ts-command-center-list"
        >
          {filteredActions.length === 0 ? (
            <div className="ts-command-empty">{emptyText}</div>
          ) : (
            filteredActions.map((action, idx) => {
              const isActive = idx === clampedIndex;
              return (
                <button
                  key={action.id}
                  id={`cmd-center-${action.id}`}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  disabled={action.disabled}
                  className={cx(
                    'ts-command-center-item',
                    isActive && 'ts-command-center-item--active',
                  )}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => triggerAction(action)}
                >
                  {action.icon && (
                    <span className="ts-command-center-item-icon">{action.icon}</span>
                  )}
                  <span className="ts-command-center-item-copy">
                    <span className="ts-command-center-item-title">
                      {action.title}
                      {action.pinned && <span className="ts-command-center-tag">Pinned</span>}
                      {!action.pinned && action.recent && (
                        <span className="ts-command-center-tag">Recent</span>
                      )}
                    </span>
                    {action.subtitle && (
                      <span className="ts-command-center-item-sub">{action.subtitle}</span>
                    )}
                  </span>
                  {action.shortcut && (
                    <span className="ts-command-center-shortcut">
                      {action.shortcut.map((key) => (
                        <kbd key={key} className="ts-kbd ts-kbd--sm">
                          {key}
                        </kbd>
                      ))}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {showPreview && (
          <aside className="ts-command-center-preview" aria-label="Command preview">
            {activeAction ? (
              (activeAction.preview ?? (
                <div className="ts-command-center-preview-default">
                  <div className="ts-command-center-preview-kicker">
                    {activeAction.category ?? activeAction.scope}
                  </div>
                  <h4 className="ts-command-center-preview-title">{activeAction.title}</h4>
                  {activeAction.subtitle && (
                    <p className="ts-command-center-preview-desc">{activeAction.subtitle}</p>
                  )}
                </div>
              ))
            ) : (
              <div className="ts-command-center-preview-empty">
                Select a command to inspect details and keyboard shortcuts.
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

export interface CommandCenterDialogProps extends Omit<CommandCenterProps, 'onActionSelect'> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  enableGlobalShortcut?: boolean;
  onActionSelect?: (action: CommandCenterAction) => void;
}

export function CommandCenterDialog({
  open,
  onOpenChange,
  enableGlobalShortcut = false,
  onActionSelect,
  ...rest
}: CommandCenterDialogProps) {
  useEffect(() => {
    if (!enableGlobalShortcut) return;
    const handleGlobal = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', handleGlobal);
    return () => window.removeEventListener('keydown', handleGlobal);
  }, [enableGlobalShortcut, onOpenChange, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="ts-command-center-dialog">
        <DialogTitle className="ts-sr-only">Command Center</DialogTitle>
        <CommandCenter
          {...rest}
          onActionSelect={(action) => {
            onActionSelect?.(action);
            onOpenChange(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
