'use client';

import {
  useRef,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type Ref,
} from 'react';
import { useControllableState } from '@tessera-ui/hooks';
import { CloseIcon, SearchIcon } from '@tessera-ui/icons';
import { composeRefs, cx, KEYS } from '@tessera-ui/utils';
import { Spinner } from '../feedback/Spinner.tsx';
import { Kbd } from '../typography/Text.tsx';
import { getFormFieldDescribedBy, useFormFieldContext } from './context.ts';

export interface SearchInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size' | 'type'
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onSearch?: (value: string) => void;
  onClear?: () => void;
  variant?: 'outline' | 'filled' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  invalid?: boolean;
  shortcut?: string;
  ref?: Ref<HTMLInputElement>;
}

export function SearchInput({
  value,
  defaultValue = '',
  onValueChange,
  onSearch,
  onClear,
  onChange,
  onKeyDown,
  variant = 'outline',
  size = 'md',
  loading = false,
  invalid,
  disabled,
  shortcut,
  placeholder = 'Search...',
  id,
  className,
  'aria-describedby': ariaDescribedBy,
  ref,
  ...rest
}: SearchInputProps) {
  const field = useFormFieldContext();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useControllableState({
    prop: value,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const isInvalid = invalid ?? field?.invalid ?? false;
  const isDisabled = Boolean(disabled ?? field?.disabled ?? false);
  const describedBy = getFormFieldDescribedBy(field, ariaDescribedBy);

  const handleClear = () => {
    setQuery('');
    onClear?.();
    inputRef.current?.focus();
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
    onChange?.(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === KEYS.Escape && query) {
      event.preventDefault();
      handleClear();
    } else if (event.key === KEYS.Enter) {
      onSearch?.(query);
    }
  };

  return (
    <div
      data-invalid={isInvalid ? 'true' : undefined}
      data-disabled={isDisabled ? '' : undefined}
      className={cx(
        'ts-input-wrap ts-search-input',
        `ts-input-wrap--${variant}`,
        `ts-input-wrap--${size}`,
        isInvalid && 'ts-input-wrap--invalid',
        isDisabled && 'ts-input-wrap--disabled',
        className,
      )}
    >
      <span className="ts-input-addon ts-input-addon--leading" aria-hidden="true">
        <SearchIcon size={15} />
      </span>
      <input
        ref={composeRefs(ref, inputRef)}
        id={id ?? field?.id}
        type="search"
        value={query}
        disabled={isDisabled}
        placeholder={placeholder}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy}
        aria-busy={loading || undefined}
        className="ts-input-inner ts-search-input-field"
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        {...rest}
      />
      {loading && <Spinner size="xs" tone="muted" label="Searching" />}
      {!loading && query && !isDisabled && (
        <button
          type="button"
          aria-label="Clear search"
          className="ts-input-clear"
          onClick={handleClear}
        >
          <CloseIcon size={13} />
        </button>
      )}
      {!query && shortcut && <Kbd>{shortcut}</Kbd>}
    </div>
  );
}
