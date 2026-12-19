'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useControllableState, useId } from '@tessera-ui/hooks';
import { SearchIcon } from '@tessera-ui/icons';
import { composeRefs, cx, isBrowser, KEYS, wrapIndex } from '@tessera-ui/utils';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../overlays/Dialog.tsx';

interface RegisteredCommandItem {
  value: string;
  label: string;
  keywords: string[];
  disabled: boolean;
  onSelect?: (value: string) => void;
}

interface CommandContextValue {
  query: string;
  setQuery: (q: string) => void;
  activeValue: string | null;
  setActiveValue: (v: string | null) => void;
  visibleValues: string[];
  registerItem: (item: RegisteredCommandItem) => () => void;
  selectValue: (value: string) => void;
  listId: string;
  inputId: string;
  matches: (value: string, label: string, keywords?: string[]) => boolean;
}

const CommandContext = createContext<CommandContextValue | null>(null);

function useCommandContext(name: string) {
  const ctx = useContext(CommandContext);
  if (!ctx) throw new Error(`${name} must be rendered inside <Command>`);
  return ctx;
}

export interface CommandProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (q: string) => void;
  onSelect?: (value: string) => void;
  ref?: Ref<HTMLDivElement>;
}

export function Command({
  query: queryProp,
  defaultQuery = '',
  onQueryChange,
  onSelect,
  className,
  children,
  onKeyDown,
  ref,
  ...rest
}: CommandProps) {
  const [query, setQueryState] = useControllableState({
    prop: queryProp,
    defaultProp: defaultQuery,
    onChange: onQueryChange,
  });
  const [selectedValue, setSelectedValue] = useState<string | null>(null);
  const [items, setItems] = useState<RegisteredCommandItem[]>([]);
  const listId = useId();
  const inputId = useId();

  const registerItem = useCallback((item: RegisteredCommandItem) => {
    setItems((prev) => [...prev.filter((i) => i.value !== item.value), item]);
    return () => {
      setItems((prev) => prev.filter((i) => i.value !== item.value));
    };
  }, []);

  const matches = useCallback(
    (_value: string, label: string, keywords: string[] = []) => {
      const needle = query.trim().toLowerCase();
      if (!needle) return true;
      return (
        label.toLowerCase().includes(needle) ||
        keywords.some((kw) => kw.toLowerCase().includes(needle))
      );
    },
    [query],
  );

  const visibleItems = useMemo(
    () => items.filter((item) => !item.disabled && matches(item.value, item.label, item.keywords)),
    [items, matches],
  );
  const visibleValues = useMemo(() => visibleItems.map((i) => i.value), [visibleItems]);

  const activeValue =
    selectedValue && visibleValues.includes(selectedValue)
      ? selectedValue
      : (visibleValues[0] ?? null);

  const setQuery = useCallback(
    (nextQuery: string) => {
      setQueryState(nextQuery);
      setSelectedValue(null);
    },
    [setQueryState],
  );

  const selectValue = useCallback(
    (value: string) => {
      const target = items.find((i) => i.value === value);
      if (target?.disabled) return;
      target?.onSelect?.(value);
      onSelect?.(value);
    },
    [items, onSelect],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || visibleValues.length === 0) return;
    const currentIdx = activeValue ? visibleValues.indexOf(activeValue) : 0;

    if (event.key === KEYS.ArrowDown) {
      event.preventDefault();
      const next = visibleValues[wrapIndex(currentIdx + 1, visibleValues.length, true)];
      if (next) setSelectedValue(next);
    } else if (event.key === KEYS.ArrowUp) {
      event.preventDefault();
      const prev = visibleValues[wrapIndex(currentIdx - 1, visibleValues.length, true)];
      if (prev) setSelectedValue(prev);
    } else if (event.key === KEYS.Home) {
      event.preventDefault();
      if (visibleValues[0]) setSelectedValue(visibleValues[0]);
    } else if (event.key === KEYS.End) {
      event.preventDefault();
      const last = visibleValues[visibleValues.length - 1];
      if (last) setSelectedValue(last);
    } else if (event.key === KEYS.Enter && activeValue) {
      event.preventDefault();
      selectValue(activeValue);
    }
  };

  const ctx = useMemo<CommandContextValue>(
    () => ({
      query,
      setQuery,
      activeValue,
      setActiveValue: setSelectedValue,
      visibleValues,
      registerItem,
      selectValue,
      listId,
      inputId,
      matches,
    }),
    [
      query,
      setQuery,
      activeValue,
      visibleValues,
      registerItem,
      selectValue,
      listId,
      inputId,
      matches,
    ],
  );

  return (
    <CommandContext.Provider value={ctx}>
      <div ref={ref} className={cx('ts-command', className)} onKeyDown={handleKeyDown} {...rest}>
        {children}
      </div>
    </CommandContext.Provider>
  );
}

export interface CommandDialogProps extends CommandProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: string;
  description?: string;
  enableShortcut?: boolean;
}

export function CommandDialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  title = 'Command Palette',
  description = 'Search commands and jump to actions.',
  enableShortcut = true,
  children,
  ...commandProps
}: CommandDialogProps) {
  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });

  useEffect(() => {
    if (!enableShortcut || !isBrowser) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enableShortcut, setOpen]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="ts-command-dialog">
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">{description}</DialogDescription>
        <Command
          {...commandProps}
          onSelect={(val) => {
            commandProps.onSelect?.(val);
            setOpen(false);
          }}
        >
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  );
}

export function CommandInput({
  className,
  placeholder = 'Type a command or search...',
  onChange,
  ref,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'value'> & { ref?: Ref<HTMLInputElement> }) {
  const ctx = useCommandContext('CommandInput');
  return (
    <div className="ts-command-input-wrap">
      <SearchIcon size={16} className="ts-command-input-icon" />
      <input
        ref={ref}
        id={ctx.inputId}
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-controls={ctx.listId}
        aria-activedescendant={ctx.activeValue ? `ts-cmd-${ctx.activeValue}` : undefined}
        value={ctx.query}
        placeholder={placeholder}
        className={cx('ts-command-input', className)}
        onChange={(e) => {
          onChange?.(e);
          ctx.setQuery(e.target.value);
        }}
        {...rest}
      />
    </div>
  );
}

export function CommandList({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  const ctx = useCommandContext('CommandList');
  return (
    <div
      ref={ref}
      id={ctx.listId}
      role="listbox"
      aria-label="Commands"
      className={cx('ts-command-list', className)}
      {...rest}
    />
  );
}

export function CommandEmpty({
  className,
  children = 'No matching commands found.',
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  const ctx = useCommandContext('CommandEmpty');
  if (ctx.visibleValues.length > 0) return null;
  return (
    <div ref={ref} role="status" className={cx('ts-command-empty', className)} {...rest}>
      {children}
    </div>
  );
}

export interface CommandGroupProps extends HTMLAttributes<HTMLDivElement> {
  heading?: string;
  ref?: Ref<HTMLDivElement>;
}

export function CommandGroup({ heading, className, children, ref, ...rest }: CommandGroupProps) {
  return (
    <div
      ref={ref}
      role="group"
      aria-label={heading}
      className={cx('ts-command-group', className)}
      {...rest}
    >
      {heading && <div className="ts-command-group-heading">{heading}</div>}
      {children}
    </div>
  );
}

export interface CommandItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  value: string;
  keywords?: string[];
  disabled?: boolean;
  onSelect?: (value: string) => void;
  icon?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

export function CommandItem({
  value,
  keywords = [],
  disabled = false,
  onSelect,
  icon,
  className,
  children,
  onClick,
  onMouseEnter,
  ref,
  ...rest
}: CommandItemProps) {
  const { matches, registerItem, activeValue, setActiveValue, selectValue } =
    useCommandContext('CommandItem');
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const labelText = typeof children === 'string' ? children : value;
  const visible = matches(value, labelText, keywords);
  const onSelectRef = useRef(onSelect);
  const keywordsKey = keywords.join('|');

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const label = nodeRef.current?.textContent?.trim() || labelText;
    return registerItem({
      value,
      label,
      keywords: keywordsKey ? keywordsKey.split('|') : [],
      disabled,
      onSelect: (v) => onSelectRef.current?.(v),
    });
  }, [registerItem, value, labelText, disabled, keywordsKey]);

  if (!visible) return null;

  const isActive = activeValue === value;

  return (
    <div
      ref={composeRefs(ref, nodeRef)}
      id={`ts-cmd-${value}`}
      role="option"
      aria-selected={isActive}
      aria-disabled={disabled || undefined}
      data-active={isActive ? 'true' : undefined}
      data-disabled={disabled ? '' : undefined}
      className={cx(
        'ts-command-item',
        isActive && 'ts-command-item--active',
        disabled && 'ts-command-item--disabled',
        className,
      )}
      onMouseEnter={(e) => {
        onMouseEnter?.(e);
        if (!disabled) setActiveValue(value);
      }}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && !disabled) {
          selectValue(value);
        }
      }}
      {...rest}
    >
      {icon && (
        <span className="ts-command-item-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="ts-command-item-label">{children}</span>
    </div>
  );
}

export function CommandSeparator({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      role="separator"
      aria-orientation="horizontal"
      className={cx('ts-dropdown-separator', className)}
      {...rest}
    />
  );
}

export function CommandShortcut({
  className,
  ref,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { ref?: Ref<HTMLSpanElement> }) {
  return <span ref={ref} className={cx('ts-menu-shortcut', className)} {...rest} />;
}
