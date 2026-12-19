'use client';

import { useMemo, useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { ChevronRightIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';

export interface NestedNavNode {
  id: string;
  label: string;
  href?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  children?: readonly NestedNavNode[];
}

export interface NestedNavigationProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  items: readonly NestedNavNode[];
  activeId?: string;
  defaultActiveId?: string;
  onActiveChange?: (id: string, item: NestedNavNode) => void;
  ariaLabel?: string;
  ref?: Ref<HTMLElement>;
}

function collectAncestorIds(
  items: readonly NestedNavNode[],
  targetId: string | undefined,
  trail: string[] = [],
): string[] {
  if (!targetId) return [];
  for (const item of items) {
    if (item.id === targetId) return trail;
    if (item.children?.length) {
      const found = collectAncestorIds(item.children, targetId, [...trail, item.id]);
      if (found.length > 0 || item.children.some((c) => c.id === targetId)) {
        return found.length > 0 ? found : [...trail, item.id];
      }
    }
  }
  return [];
}

export function NestedNavigation({
  items,
  activeId: controlledActiveId,
  defaultActiveId,
  onActiveChange,
  ariaLabel = 'Nested navigation',
  className,
  ref,
  ...rest
}: NestedNavigationProps) {
  const [uncontrolledActiveId, setUncontrolledActiveId] = useState<string | undefined>(
    defaultActiveId,
  );
  const activeId = controlledActiveId ?? uncontrolledActiveId;

  const autoExpanded = useMemo(() => collectAncestorIds(items, activeId), [activeId, items]);
  const [manualExpanded, setManualExpanded] = useState<Record<string, boolean>>({});

  const isGroupExpanded = (id: string) => {
    if (manualExpanded[id] !== undefined) return manualExpanded[id];
    return autoExpanded.includes(id);
  };

  const toggleGroup = (id: string) => {
    setManualExpanded((prev) => ({ ...prev, [id]: !isGroupExpanded(id) }));
  };

  const handleSelect = (item: NestedNavNode) => {
    if (controlledActiveId === undefined) setUncontrolledActiveId(item.id);
    onActiveChange?.(item.id, item);
  };

  const renderNodes = (list: readonly NestedNavNode[], depth: number): ReactNode => (
    <ul className={cx('ts-nested-nav-list', depth > 0 && 'ts-nested-nav-sublist')}>
      {list.map((item) => {
        const hasChildren = Boolean(item.children && item.children.length > 0);
        const expanded = hasChildren && isGroupExpanded(item.id);
        const isActive = item.id === activeId;

        if (hasChildren) {
          return (
            <NestedNavGroup
              key={item.id}
              label={item.label}
              icon={item.icon}
              badge={item.badge}
              expanded={expanded}
              active={isActive}
              onToggle={() => toggleGroup(item.id)}
            >
              {renderNodes(item.children ?? [], depth + 1)}
            </NestedNavGroup>
          );
        }

        return (
          <NestedNavItem
            key={item.id}
            label={item.label}
            href={item.href}
            icon={item.icon}
            badge={item.badge}
            active={isActive}
            onClick={() => handleSelect(item)}
          />
        );
      })}
    </ul>
  );

  return (
    <nav ref={ref} aria-label={ariaLabel} className={cx('ts-nested-nav', className)} {...rest}>
      {renderNodes(items, 0)}
    </nav>
  );
}

export interface NestedNavGroupProps {
  label: string;
  icon?: ReactNode;
  badge?: ReactNode;
  expanded: boolean;
  active?: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export function NestedNavGroup({
  label,
  icon,
  badge,
  expanded,
  active = false,
  onToggle,
  children,
}: NestedNavGroupProps) {
  return (
    <li className="ts-nested-nav-group">
      <button
        type="button"
        aria-expanded={expanded}
        className={cx('ts-nested-nav-trigger', active && 'ts-nested-nav-item--active')}
        onClick={onToggle}
      >
        {icon && <span className="ts-nested-nav-icon">{icon}</span>}
        <span className="ts-nested-nav-label">{label}</span>
        {badge && <span className="ts-nested-nav-badge">{badge}</span>}
        <ChevronRightIcon
          size={14}
          className={cx('ts-nested-nav-chevron', expanded && 'ts-nested-nav-chevron--open')}
        />
      </button>
      {expanded && children}
    </li>
  );
}

export interface NestedNavItemProps {
  label: string;
  href?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  active?: boolean;
  onClick?: () => void;
}

export function NestedNavItem({
  label,
  href,
  icon,
  badge,
  active = false,
  onClick,
}: NestedNavItemProps) {
  return (
    <li>
      {href ? (
        <a
          href={href}
          aria-current={active ? 'page' : undefined}
          className={cx('ts-nested-nav-item', active && 'ts-nested-nav-item--active')}
          onClick={(e) => {
            if (onClick) {
              e.preventDefault();
              onClick();
            }
          }}
        >
          {icon && <span className="ts-nested-nav-icon">{icon}</span>}
          <span className="ts-nested-nav-label">{label}</span>
          {badge && <span className="ts-nested-nav-badge">{badge}</span>}
        </a>
      ) : (
        <button
          type="button"
          aria-current={active ? 'page' : undefined}
          className={cx('ts-nested-nav-item', active && 'ts-nested-nav-item--active')}
          onClick={onClick}
        >
          {icon && <span className="ts-nested-nav-icon">{icon}</span>}
          <span className="ts-nested-nav-label">{label}</span>
          {badge && <span className="ts-nested-nav-badge">{badge}</span>}
        </button>
      )}
    </li>
  );
}
