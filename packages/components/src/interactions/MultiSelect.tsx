'use client';

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { CheckIcon, ChevronDownIcon, PlusIcon, CloseIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import { Spinner } from '../feedback/Spinner.tsx';

export interface MultiSelectOption {
  value: string;
  label: string;
  group?: string;
  description?: string;
  disabled?: boolean;
}

export interface MultiSelectProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  options: readonly MultiSelectOption[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (values: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  maxCount?: number;
  selectAllLabel?: string;
  disabled?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export function MultiSelect({
  options,
  value: controlledValue,
  defaultValue = [],
  onValueChange,
  placeholder = 'Select options...',
  searchPlaceholder = 'Filter options...',
  maxCount = 3,
  selectAllLabel = 'Select all matching',
  disabled = false,
  className,
  ref,
  ...rest
}: MultiSelectProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState<string[]>(() => [...defaultValue]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const listboxId = useId();

  const selectedValues = controlledValue ?? uncontrolledValue;
  const selectedSet = useMemo(() => new Set(selectedValues), [selectedValues]);

  const setValues = useCallback(
    (next: string[]) => {
      if (controlledValue === undefined) setUncontrolledValue(next);
      onValueChange?.(next);
    },
    [controlledValue, onValueChange],
  );

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.description?.toLowerCase().includes(q) ?? false),
    );
  }, [options, query]);

  const toggleOption = (optValue: string) => {
    if (selectedSet.has(optValue)) {
      setValues(selectedValues.filter((v) => v !== optValue));
    } else {
      setValues([...selectedValues, optValue]);
    }
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === 'Backspace' && !open && selectedValues.length > 0) {
      setValues(selectedValues.slice(0, -1));
    } else if (event.key === 'Enter' || event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
    }
  };

  const selectedOptions = options.filter((o) => selectedSet.has(o.value));
  const visibleChips = selectedOptions.slice(0, maxCount);
  const overflowCount = Math.max(0, selectedOptions.length - visibleChips.length);

  return (
    <div
      ref={(node) => {
        rootRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref && typeof ref === 'object') {
          (ref as { current: HTMLDivElement | null }).current = node;
        }
      }}
      className={cx('ts-multi-select', disabled && 'ts-multi-select--disabled', className)}
      {...rest}
    >
      <div
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-label={rest['aria-label'] ?? placeholder}
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        aria-disabled={disabled || undefined}
        className="ts-multi-select-trigger"
        onClick={() => {
          if (!disabled) setOpen((prev) => !prev);
        }}
        onKeyDown={handleTriggerKeyDown}
      >
        <div className="ts-multi-select-chips">
          {selectedOptions.length === 0 ? (
            <span className="ts-multi-select-placeholder">{placeholder}</span>
          ) : (
            <>
              {visibleChips.map((opt) => (
                <span key={opt.value} className="ts-multi-select-chip">
                  <span>{opt.label}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${opt.label}`}
                    className="ts-multi-select-chip-remove"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleOption(opt.value);
                    }}
                  >
                    <CloseIcon size={11} />
                  </button>
                </span>
              ))}
              {overflowCount > 0 && (
                <span className="ts-multi-select-overflow ts-numeric">+{overflowCount}</span>
              )}
            </>
          )}
        </div>
        <ChevronDownIcon size={15} className="ts-select-chevron" />
      </div>

      {open && (
        <div className="ts-multi-select-popover">
          <div className="ts-multi-select-search-wrap">
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="ts-multi-select-search"
            />
          </div>

          <div className="ts-multi-select-actions">
            <button
              type="button"
              className="ts-multi-select-action-btn"
              onClick={() => {
                const enabledFiltered = filteredOptions
                  .filter((o) => !o.disabled)
                  .map((o) => o.value);
                const merged = Array.from(new Set([...selectedValues, ...enabledFiltered]));
                setValues(merged);
              }}
            >
              {selectAllLabel}
            </button>
            {selectedValues.length > 0 && (
              <button
                type="button"
                className="ts-multi-select-action-btn"
                onClick={() => setValues([])}
              >
                Clear
              </button>
            )}
          </div>

          <ul
            id={listboxId}
            role="listbox"
            aria-label={rest['aria-label'] ?? placeholder}
            aria-multiselectable="true"
            className="ts-multi-select-list"
          >
            {filteredOptions.length === 0 ? (
              <li className="ts-combobox-empty">No options matched.</li>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = selectedSet.has(opt.value);
                return (
                  <li key={opt.value} role="none">
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={opt.disabled}
                      className={cx(
                        'ts-multi-select-option',
                        isSelected && 'ts-multi-select-option--selected',
                      )}
                      onClick={() => toggleOption(opt.value)}
                    >
                      <span className="ts-multi-select-option-label">
                        <span>{opt.label}</span>
                        {opt.description && (
                          <span className="ts-multi-select-option-desc">{opt.description}</span>
                        )}
                      </span>
                      {isSelected && <CheckIcon size={14} />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

export interface AdvancedComboboxProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  options: readonly MultiSelectOption[];
  multiple?: boolean;
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  onSearch?: (
    query: string,
  ) => Promise<readonly MultiSelectOption[]> | readonly MultiSelectOption[];
  debounceMs?: number;
  creatable?: boolean;
  onCreateOption?: (label: string) => MultiSelectOption | void;
  renderOption?: (option: MultiSelectOption, selected: boolean) => ReactNode;
  placeholder?: string;
  ref?: Ref<HTMLDivElement>;
}

export function AdvancedCombobox({
  options: initialOptions,
  multiple = false,
  value: controlledValue,
  defaultValue,
  onValueChange,
  onSearch,
  debounceMs = 180,
  creatable = false,
  onCreateOption,
  renderOption,
  placeholder = 'Search or create option...',
  className,
  ref,
  ...rest
}: AdvancedComboboxProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState<string | string[]>(
    () => defaultValue ?? (multiple ? [] : ''),
  );
  const [createdOptions, setCreatedOptions] = useState<MultiSelectOption[]>([]);
  const [asyncOptions, setAsyncOptions] = useState<readonly MultiSelectOption[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const listboxId = useId();

  const currentValue = controlledValue !== undefined ? controlledValue : uncontrolledValue;
  const selectedArray = useMemo(
    () => (Array.isArray(currentValue) ? currentValue : currentValue ? [currentValue] : []),
    [currentValue],
  );
  const selectedSet = useMemo(() => new Set(selectedArray), [selectedArray]);

  useEffect(() => {
    if (!onSearch || !open) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await onSearch(query);
        if (!cancelled) setAsyncOptions(res);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, debounceMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [debounceMs, onSearch, open, query]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const combinedOptions = useMemo(() => {
    const base = asyncOptions ?? initialOptions;
    const seen = new Set(base.map((o) => o.value));
    return [...base, ...createdOptions.filter((c) => !seen.has(c.value))];
  }, [asyncOptions, createdOptions, initialOptions]);

  const filteredOptions = useMemo(() => {
    if (asyncOptions) return combinedOptions;
    const q = query.trim().toLowerCase();
    if (!q) return combinedOptions;
    return combinedOptions.filter((o) => o.label.toLowerCase().includes(q));
  }, [asyncOptions, combinedOptions, query]);

  const canCreate =
    creatable &&
    query.trim().length > 0 &&
    !filteredOptions.some((o) => o.label.toLowerCase() === query.trim().toLowerCase());

  const setVal = (next: string | string[]) => {
    if (controlledValue === undefined) setUncontrolledValue(next);
    onValueChange?.(next);
  };

  const selectOption = (opt: MultiSelectOption) => {
    if (opt.disabled) return;
    if (multiple) {
      const next = selectedSet.has(opt.value)
        ? selectedArray.filter((v) => v !== opt.value)
        : [...selectedArray, opt.value];
      setVal(next);
    } else {
      setVal(opt.value);
      setQuery(opt.label);
      setOpen(false);
    }
  };

  const handleCreate = () => {
    const label = query.trim();
    if (!label) return;
    const created = onCreateOption?.(label) ?? {
      value: label.toLowerCase().replace(/\s+/g, '-'),
      label,
    };
    setCreatedOptions((prev) => [...prev, created]);
    selectOption(created);
    if (multiple) setQuery('');
  };

  return (
    <div
      ref={(node) => {
        rootRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref && typeof ref === 'object') {
          (ref as { current: HTMLDivElement | null }).current = node;
        }
      }}
      className={cx('ts-adv-combobox', className)}
      {...rest}
    >
      <div className="ts-adv-combobox-control">
        <input
          type="text"
          role="combobox"
          aria-label={rest['aria-label'] ?? placeholder}
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          value={query}
          placeholder={
            !multiple && selectedArray[0]
              ? (combinedOptions.find((o) => o.value === selectedArray[0])?.label ?? placeholder)
              : placeholder
          }
          className="ts-combobox-input"
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setHighlightIdx(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setOpen(true);
              setHighlightIdx((prev) =>
                filteredOptions.length === 0 ? 0 : (prev + 1) % filteredOptions.length,
              );
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setHighlightIdx((prev) =>
                filteredOptions.length === 0
                  ? 0
                  : (prev - 1 + filteredOptions.length) % filteredOptions.length,
              );
            } else if (e.key === 'Enter' && open) {
              e.preventDefault();
              const target = filteredOptions[highlightIdx];
              if (target) selectOption(target);
              else if (canCreate) handleCreate();
            } else if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
        />
        {loading && <Spinner size="xs" />}
      </div>

      {multiple && selectedArray.length > 0 && (
        <div className="ts-adv-combobox-selected-row">
          {selectedArray.map((val) => {
            const label = combinedOptions.find((o) => o.value === val)?.label ?? val;
            return (
              <span key={val} className="ts-multi-select-chip">
                <span>{label}</span>
                <button
                  type="button"
                  aria-label={`Remove ${label}`}
                  className="ts-multi-select-chip-remove"
                  onClick={() => setVal(selectedArray.filter((v) => v !== val))}
                >
                  <CloseIcon size={11} />
                </button>
              </span>
            );
          })}
        </div>
      )}

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={rest['aria-label'] ?? placeholder}
          aria-multiselectable={multiple || undefined}
          className="ts-adv-combobox-list"
        >
          {filteredOptions.map((opt, idx) => {
            const isSelected = selectedSet.has(opt.value);
            return (
              <li key={opt.value} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={opt.disabled}
                  className={cx(
                    'ts-multi-select-option',
                    idx === highlightIdx && 'ts-multi-select-option--highlighted',
                    isSelected && 'ts-multi-select-option--selected',
                  )}
                  onClick={() => selectOption(opt)}
                >
                  {renderOption ? renderOption(opt, isSelected) : <span>{opt.label}</span>}
                  {isSelected && <CheckIcon size={14} />}
                </button>
              </li>
            );
          })}

          {canCreate && (
            <li>
              <button type="button" className="ts-adv-combobox-create" onClick={handleCreate}>
                <PlusIcon size={13} />
                <span>Create &ldquo;{query.trim()}&rdquo;</span>
              </button>
            </li>
          )}

          {filteredOptions.length === 0 && !canCreate && (
            <li className="ts-combobox-empty">
              {loading ? 'Searching...' : 'No matching options found.'}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
