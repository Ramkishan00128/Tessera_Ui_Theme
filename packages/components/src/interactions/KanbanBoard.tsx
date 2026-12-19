'use client';

import { useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { ArrowRightIcon, PlusIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import { EmptyState, LoadingState } from '../feedback/StateViews.tsx';
import { DndProvider, Draggable, Droppable, type DndDropEvent } from './DragAndDrop.tsx';

export interface KanbanCardItem {
  id: string;
  title: string;
  description?: string;
  tag?: string;
  priority?: 'low' | 'medium' | 'high';
  assignee?: string;
  due?: string;
}

export interface KanbanColumnData {
  id: string;
  title: string;
  wipLimit?: number;
  items: readonly KanbanCardItem[];
}

export interface KanbanBoardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  columns: readonly KanbanColumnData[];
  onColumnsChange?: (columns: KanbanColumnData[]) => void;
  onCardMove?: (cardId: string, fromColumnId: string, toColumnId: string) => void;
  onAddCard?: (columnId: string, title: string) => void;
  renderCard?: (card: KanbanCardItem, column: KanbanColumnData) => ReactNode;
  loading?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export function KanbanBoard({
  columns,
  onColumnsChange,
  onCardMove,
  onAddCard,
  renderCard,
  loading = false,
  className,
  ref,
  ...rest
}: KanbanBoardProps) {
  const [draftTitles, setDraftTitles] = useState<Record<string, string>>({});
  const [addingColumnId, setAddingColumnId] = useState<string | null>(null);

  if (loading) {
    return <LoadingState mode="skeleton" title="Loading board columns..." />;
  }

  const moveCard = (cardId: string, targetColumnId: string) => {
    const sourceCol = columns.find((col) => col.items.some((item) => item.id === cardId));
    if (!sourceCol || sourceCol.id === targetColumnId) return;
    const card = sourceCol.items.find((item) => item.id === cardId);
    if (!card) return;

    const nextColumns = columns.map((col) => {
      if (col.id === sourceCol.id) {
        return { ...col, items: col.items.filter((i) => i.id !== cardId) };
      }
      if (col.id === targetColumnId) {
        return { ...col, items: [...col.items, card] };
      }
      return col;
    });
    onColumnsChange?.(nextColumns);
    onCardMove?.(cardId, sourceCol.id, targetColumnId);
  };

  const handleDndEnd = (event: DndDropEvent) => {
    moveCard(event.activeId, event.targetContainerId);
  };

  return (
    <DndProvider onDragEnd={handleDndEnd}>
      <div
        ref={ref}
        role="region"
        aria-label="Kanban workflow board"
        className={cx('ts-kanban-board', className)}
        {...rest}
      >
        {columns.map((col, colIdx) => {
          const overLimit = col.wipLimit !== undefined && col.items.length > col.wipLimit;
          const nextCol = columns[colIdx + 1];
          const prevCol = columns[colIdx - 1];

          return (
            <KanbanColumn
              key={col.id}
              id={col.id}
              title={col.title}
              count={col.items.length}
              wipLimit={col.wipLimit}
              overLimit={overLimit}
              footer={
                onAddCard ? (
                  addingColumnId === col.id ? (
                    <form
                      className="ts-kanban-add-form"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const title = (draftTitles[col.id] ?? '').trim();
                        if (!title) return;
                        onAddCard(col.id, title);
                        setDraftTitles((prev) => ({ ...prev, [col.id]: '' }));
                        setAddingColumnId(null);
                      }}
                    >
                      <input
                        type="text"
                        autoFocus
                        value={draftTitles[col.id] ?? ''}
                        onChange={(e) =>
                          setDraftTitles((prev) => ({ ...prev, [col.id]: e.target.value }))
                        }
                        placeholder="Card title..."
                        aria-label={`New card title in ${col.title}`}
                        className="ts-kanban-add-input"
                      />
                      <div className="ts-kanban-add-actions">
                        <button
                          type="submit"
                          className="ts-button ts-button--primary ts-button--sm"
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          className="ts-button ts-button--ghost ts-button--sm"
                          onClick={() => setAddingColumnId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button
                      type="button"
                      className="ts-kanban-add-trigger"
                      onClick={() => setAddingColumnId(col.id)}
                    >
                      <PlusIcon size={14} />
                      <span>Add item</span>
                    </button>
                  )
                ) : null
              }
            >
              {col.items.length === 0 ? (
                <EmptyState
                  size="sm"
                  title="Empty lane"
                  description="Drop an item here or add a new card."
                />
              ) : (
                col.items.map((card) => (
                  <Draggable key={card.id} id={card.id} containerId={col.id}>
                    {renderCard ? (
                      renderCard(card, col)
                    ) : (
                      <KanbanCard
                        card={card}
                        onMovePrev={prevCol ? () => moveCard(card.id, prevCol.id) : undefined}
                        onMoveNext={nextCol ? () => moveCard(card.id, nextCol.id) : undefined}
                        prevLabel={prevCol?.title}
                        nextLabel={nextCol?.title}
                      />
                    )}
                  </Draggable>
                ))
              )}
            </KanbanColumn>
          );
        })}
      </div>
    </DndProvider>
  );
}

export interface KanbanColumnProps {
  id: string;
  title: string;
  count: number;
  wipLimit?: number;
  overLimit?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}

export function KanbanColumn({
  id,
  title,
  count,
  wipLimit,
  overLimit = false,
  footer,
  children,
}: KanbanColumnProps) {
  return (
    <Droppable id={id} className="ts-kanban-column" aria-label={`${title} column`}>
      <div className="ts-kanban-column-header">
        <span className="ts-kanban-column-title">{title}</span>
        <span
          className={cx(
            'ts-kanban-column-count ts-numeric',
            overLimit && 'ts-kanban-column-count--over',
          )}
        >
          {wipLimit !== undefined ? `${count}/${wipLimit}` : count}
        </span>
      </div>
      <div className="ts-kanban-column-list">{children}</div>
      {footer && <div className="ts-kanban-column-footer">{footer}</div>}
    </Droppable>
  );
}

export interface KanbanCardProps extends HTMLAttributes<HTMLDivElement> {
  card: KanbanCardItem;
  onMovePrev?: () => void;
  onMoveNext?: () => void;
  prevLabel?: string;
  nextLabel?: string;
  ref?: Ref<HTMLDivElement>;
}

export function KanbanCard({
  card,
  onMovePrev,
  onMoveNext,
  prevLabel,
  nextLabel,
  className,
  ref,
  ...rest
}: KanbanCardProps) {
  return (
    <article ref={ref} className={cx('ts-kanban-card', className)} {...rest}>
      <div className="ts-kanban-card-top">
        <h4 className="ts-kanban-card-title">{card.title}</h4>
        {card.priority && (
          <span className={cx('ts-kanban-priority', `ts-kanban-priority--${card.priority}`)}>
            {card.priority}
          </span>
        )}
      </div>

      {card.description && <p className="ts-kanban-card-desc">{card.description}</p>}

      <div className="ts-kanban-card-meta">
        <span className="ts-kanban-card-sub">
          {[card.tag, card.assignee, card.due].filter(Boolean).join(' · ')}
        </span>

        {(onMovePrev || onMoveNext) && (
          <div className="ts-kanban-card-moves">
            {onMovePrev && (
              <button
                type="button"
                aria-label={`Move ${card.title} back to ${prevLabel ?? 'previous column'}`}
                className="ts-kanban-move-btn"
                onClick={onMovePrev}
              >
                ←
              </button>
            )}
            {onMoveNext && (
              <button
                type="button"
                aria-label={`Move ${card.title} forward to ${nextLabel ?? 'next column'}`}
                className="ts-kanban-move-btn"
                onClick={onMoveNext}
              >
                <ArrowRightIcon size={12} />
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
