'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type DragEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { GripVerticalIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';

export interface DndDropEvent {
  activeId: string;
  overId: string;
  sourceContainerId?: string;
  targetContainerId: string;
}

interface DndContextValue {
  activeId: string | null;
  activeContainerId: string | null;
  overId: string | null;
  announcement: string;
  announce: (message: string) => void;
  startDrag: (id: string, containerId?: string) => void;
  setOver: (id: string | null) => void;
  endDrag: () => void;
  notifyDrop: (targetContainerId: string, overItemId?: string) => void;
}

const DndContext = createContext<DndContextValue | null>(null);

export function useDndContext() {
  return useContext(DndContext);
}

export interface DndProviderProps {
  onDragEnd?: (event: DndDropEvent) => void;
  children: ReactNode;
}

export function DndProvider({ onDragEnd, children }: DndProviderProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeContainerId, setActiveContainerId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const announce = useCallback((message: string) => {
    setAnnouncement(message);
  }, []);

  const startDrag = useCallback((id: string, containerId?: string) => {
    setActiveId(id);
    setActiveContainerId(containerId ?? null);
    setAnnouncement(`Picked up item ${id}.`);
  }, []);

  const endDrag = useCallback(() => {
    setActiveId(null);
    setActiveContainerId(null);
    setOverId(null);
  }, []);

  const notifyDrop = useCallback(
    (targetContainerId: string, overItemId?: string) => {
      if (!activeId) return;
      onDragEnd?.({
        activeId,
        overId: overItemId ?? targetContainerId,
        sourceContainerId: activeContainerId ?? undefined,
        targetContainerId,
      });
      setAnnouncement(`Dropped item ${activeId} into ${targetContainerId}.`);
      endDrag();
    },
    [activeContainerId, activeId, endDrag, onDragEnd],
  );

  const value = useMemo<DndContextValue>(
    () => ({
      activeId,
      activeContainerId,
      overId,
      announcement,
      announce,
      startDrag,
      setOver: setOverId,
      endDrag,
      notifyDrop,
    }),
    [activeContainerId, activeId, announce, announcement, endDrag, notifyDrop, overId, startDrag],
  );

  return (
    <DndContext.Provider value={value}>
      {children}
      <div className="ts-sr-only" aria-live="assertive" aria-atomic="true">
        {announcement}
      </div>
    </DndContext.Provider>
  );
}

export interface DraggableProps extends HTMLAttributes<HTMLDivElement> {
  id: string;
  containerId?: string;
  disabled?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function Draggable({
  id,
  containerId,
  disabled = false,
  className,
  children,
  onDragStart,
  onDragEnd,
  ref,
  ...rest
}: DraggableProps) {
  const ctx = useDndContext();
  const isDragging = ctx?.activeId === id;

  const handleDragStart = (event: DragEvent<HTMLDivElement>) => {
    onDragStart?.(event);
    if (disabled) return;
    event.dataTransfer?.setData('text/plain', id);
    ctx?.startDrag(id, containerId);
  };

  const handleDragEnd = (event: DragEvent<HTMLDivElement>) => {
    onDragEnd?.(event);
    ctx?.endDrag();
  };

  return (
    <div
      ref={ref}
      draggable={!disabled}
      data-dnd-id={id}
      data-dragging={isDragging ? 'true' : undefined}
      aria-grabbed={isDragging || undefined}
      className={cx('ts-draggable', isDragging && 'ts-draggable--dragging', className)}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface DroppableProps extends HTMLAttributes<HTMLDivElement> {
  id: string;
  onDropItem?: (activeId: string) => void;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function Droppable({
  id,
  onDropItem,
  className,
  children,
  onDragOver,
  onDragLeave,
  onDrop,
  ref,
  ...rest
}: DroppableProps) {
  const ctx = useDndContext();
  const [localOver, setLocalOver] = useState(false);
  const isOver = localOver || ctx?.overId === id;

  return (
    <div
      ref={ref}
      data-droppable-id={id}
      data-over={isOver ? 'true' : undefined}
      className={cx('ts-droppable', isOver && 'ts-droppable--over', className)}
      onDragOver={(e) => {
        onDragOver?.(e);
        e.preventDefault();
        if (!localOver) setLocalOver(true);
        ctx?.setOver(id);
      }}
      onDragLeave={(e) => {
        onDragLeave?.(e);
        setLocalOver(false);
        if (ctx?.overId === id) ctx.setOver(null);
      }}
      onDrop={(e) => {
        onDrop?.(e);
        e.preventDefault();
        setLocalOver(false);
        const transferred = e.dataTransfer?.getData('text/plain') || ctx?.activeId || '';
        if (transferred) {
          onDropItem?.(transferred);
        }
        ctx?.notifyDrop(id);
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface SortableListItem {
  id: string;
}

export interface SortableListProps<T extends SortableListItem> extends Omit<
  HTMLAttributes<HTMLUListElement>,
  'children'
> {
  items: readonly T[];
  onReorder: (nextItems: T[]) => void;
  renderItem: (item: T, index: number, meta: { grabbed: boolean }) => ReactNode;
  ariaLabel?: string;
  ref?: Ref<HTMLUListElement>;
}

export function SortableList<T extends SortableListItem>({
  items,
  onReorder,
  renderItem,
  ariaLabel = 'Sortable list',
  className,
  ref,
  ...rest
}: SortableListProps<T>) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [grabbedId, setGrabbedId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const moveItem = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (toIndex < 0 || toIndex >= items.length || fromIndex === toIndex) return;
      const copy = [...items];
      const [moved] = copy.splice(fromIndex, 1);
      if (!moved) return;
      copy.splice(toIndex, 0, moved);
      onReorder(copy);
      setAnnouncement(`Moved item ${moved.id} to position ${toIndex + 1} of ${items.length}.`);
    },
    [items, onReorder],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, item: T, index: number) => {
    const isGrabbed = grabbedId === item.id;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (isGrabbed) {
        setGrabbedId(null);
        setAnnouncement(`Dropped item ${item.id} at position ${index + 1}.`);
      } else {
        setGrabbedId(item.id);
        setAnnouncement(
          `Grabbed item ${item.id} at position ${index + 1}. Use ArrowUp or ArrowDown to reorder.`,
        );
      }
    } else if (isGrabbed && event.key === 'ArrowUp') {
      event.preventDefault();
      moveItem(index, index - 1);
    } else if (isGrabbed && event.key === 'ArrowDown') {
      event.preventDefault();
      moveItem(index, index + 1);
    } else if (isGrabbed && event.key === 'Escape') {
      event.preventDefault();
      setGrabbedId(null);
      setAnnouncement(`Cancelled reordering item ${item.id}.`);
    }
  };

  return (
    <>
      <ul ref={ref} aria-label={ariaLabel} className={cx('ts-sortable-list', className)} {...rest}>
        {items.map((item, idx) => {
          const isGrabbed = grabbedId === item.id;
          const isDragging = draggingId === item.id;
          return (
            <li
              key={item.id}
              draggable
              data-sortable-id={item.id}
              data-grabbed={isGrabbed ? 'true' : undefined}
              className={cx(
                'ts-sortable-item',
                isGrabbed && 'ts-sortable-item--grabbed',
                isDragging && 'ts-sortable-item--dragging',
              )}
              onDragStart={(e) => {
                setDraggingId(item.id);
                e.dataTransfer?.setData('text/plain', item.id);
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const sourceId = e.dataTransfer?.getData('text/plain') || draggingId;
                const fromIndex = items.findIndex((i) => i.id === sourceId);
                if (fromIndex !== -1) moveItem(fromIndex, idx);
                setDraggingId(null);
              }}
              onDragEnd={() => setDraggingId(null)}
            >
              <button
                type="button"
                aria-label={`Reorder item ${item.id}`}
                aria-pressed={isGrabbed}
                className="ts-sortable-handle"
                onKeyDown={(e) => handleKeyDown(e, item, idx)}
              >
                <GripVerticalIcon size={15} />
              </button>
              <div className="ts-sortable-item-body">
                {renderItem(item, idx, { grabbed: isGrabbed })}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="ts-sr-only" aria-live="assertive" aria-atomic="true">
        {announcement}
      </div>
    </>
  );
}
