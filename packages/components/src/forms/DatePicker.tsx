'use client';

import {
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type Ref,
} from 'react';
import { useControllableState } from '@tessera-ui/hooks';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '@tessera-ui/icons';
import { cx, KEYS } from '@tessera-ui/utils';
import { Popover, PopoverContent, PopoverTrigger } from '../overlays/Popover.tsx';
import { getFormFieldDescribedBy, useFormFieldContext } from './context.ts';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isSameDay(a?: Date | null, b?: Date | null): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatDateLabel(date: Date, locale = 'en-US'): string {
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

function formatAriaDay(date: Date, locale = 'en-US'): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export interface CalendarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  selected?: Date | null;
  onSelect?: (date: Date) => void;
  minDate?: Date;
  maxDate?: Date;
  locale?: string;
  ref?: Ref<HTMLDivElement>;
}

export function Calendar({
  selected,
  onSelect,
  minDate,
  maxDate,
  locale = 'en-US',
  className,
  ref,
  ...rest
}: CalendarProps) {
  const initialDate = selected ?? new Date();
  const [viewMonth, setViewMonth] = useState(
    () => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1),
  );
  const [focusedDate, setFocusedDate] = useState(() => startOfDay(initialDate));
  const dayButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLabel = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(viewMonth),
    [locale, viewMonth],
  );

  const cells = useMemo(() => {
    const grid: Array<Date | null> = [];
    for (let i = 0; i < firstWeekday; i += 1) grid.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) grid.push(new Date(year, month, d));
    return grid;
  }, [daysInMonth, firstWeekday, month, year]);

  const isDateDisabled = (date: Date) => {
    const day = startOfDay(date).getTime();
    if (minDate && day < startOfDay(minDate).getTime()) return true;
    if (maxDate && day > startOfDay(maxDate).getTime()) return true;
    return false;
  };

  const focusDay = (target: Date) => {
    const normalized = startOfDay(target);
    setFocusedDate(normalized);
    if (normalized.getFullYear() !== year || normalized.getMonth() !== month) {
      setViewMonth(new Date(normalized.getFullYear(), normalized.getMonth(), 1));
    }
    const key = normalized.toISOString().slice(0, 10);
    window.requestAnimationFrame(() => {
      dayButtonRefs.current.get(key)?.focus();
    });
  };

  const handleDayKeyDown = (date: Date, event: KeyboardEvent<HTMLButtonElement>) => {
    let deltaDays: number;
    if (event.key === KEYS.ArrowLeft) deltaDays = -1;
    else if (event.key === KEYS.ArrowRight) deltaDays = 1;
    else if (event.key === KEYS.ArrowUp) deltaDays = -7;
    else if (event.key === KEYS.ArrowDown) deltaDays = 7;
    else if (event.key === KEYS.Home) deltaDays = -date.getDay();
    else if (event.key === KEYS.End) deltaDays = 6 - date.getDay();
    else return;

    event.preventDefault();
    const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + deltaDays);
    focusDay(next);
  };

  const today = startOfDay(new Date());

  return (
    <div ref={ref} className={cx('ts-calendar', className)} {...rest}>
      <div className="ts-calendar-header">
        <button
          type="button"
          aria-label="Previous month"
          className="ts-calendar-nav"
          onClick={() => setViewMonth(new Date(year, month - 1, 1))}
        >
          <ChevronLeftIcon size={15} />
        </button>
        <div className="ts-calendar-month" aria-live="polite">
          {monthLabel}
        </div>
        <button
          type="button"
          aria-label="Next month"
          className="ts-calendar-nav"
          onClick={() => setViewMonth(new Date(year, month + 1, 1))}
        >
          <ChevronRightIcon size={15} />
        </button>
      </div>

      <div role="grid" aria-label={monthLabel} className="ts-calendar-grid">
        <div role="row" className="ts-calendar-weekdays">
          {WEEKDAYS.map((wd) => (
            <div key={wd} role="columnheader" className="ts-calendar-weekday">
              {wd}
            </div>
          ))}
        </div>
        <div className="ts-calendar-days">
          {cells.map((date, idx) => {
            if (!date) {
              return <div key={`empty-${idx}`} className="ts-calendar-empty" aria-hidden="true" />;
            }
            const key = date.toISOString().slice(0, 10);
            const isSelected = isSameDay(date, selected);
            const isToday = isSameDay(date, today);
            const isFocused = isSameDay(date, focusedDate);
            const disabled = isDateDisabled(date);

            return (
              <button
                key={key}
                ref={(node) => {
                  if (node) dayButtonRefs.current.set(key, node);
                  else dayButtonRefs.current.delete(key);
                }}
                type="button"
                role="gridcell"
                tabIndex={isSelected || isFocused ? 0 : -1}
                disabled={disabled}
                aria-selected={isSelected}
                aria-label={formatAriaDay(date, locale)}
                data-selected={isSelected ? 'true' : undefined}
                data-today={isToday ? 'true' : undefined}
                className={cx(
                  'ts-calendar-day ts-text--numeric',
                  isSelected && 'ts-calendar-day--selected',
                  isToday && 'ts-calendar-day--today',
                )}
                onClick={() => {
                  if (!disabled) onSelect?.(date);
                }}
                onKeyDown={(e) => handleDayKeyDown(date, e)}
              >
                {date.getDate()}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export interface DatePickerProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date | null) => void;
  minDate?: Date;
  maxDate?: Date;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  invalid?: boolean;
  clearable?: boolean;
  locale?: string;
  id?: string;
  name?: string;
  className?: string;
}

export function DatePicker({
  value,
  defaultValue = null,
  onValueChange,
  minDate,
  maxDate,
  placeholder = 'Select date',
  size = 'md',
  disabled,
  invalid,
  clearable = true,
  locale = 'en-US',
  id,
  name,
  className,
}: DatePickerProps) {
  const field = useFormFieldContext();
  const [open, setOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useControllableState<Date | null>({
    prop: value,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const isDisabled = Boolean(disabled ?? field?.disabled ?? false);
  const isInvalid = invalid ?? field?.invalid ?? false;
  const describedBy = getFormFieldDescribedBy(field);

  return (
    <div className={cx('ts-date-picker', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <div className="ts-date-picker-trigger-row">
          <PopoverTrigger
            id={id ?? field?.id}
            disabled={isDisabled}
            aria-invalid={isInvalid || undefined}
            aria-describedby={describedBy}
            data-invalid={isInvalid ? 'true' : undefined}
            className={cx(
              'ts-select-trigger ts-date-picker-trigger',
              `ts-select-trigger--${size}`,
              isInvalid && 'ts-select-trigger--invalid',
            )}
          >
            <span className="ts-date-picker-trigger-inner">
              <CalendarIcon size={15} className="ts-date-picker-icon" aria-hidden="true" />
              <span className={cx(!selectedDate && 'ts-date-picker-placeholder')}>
                {selectedDate ? formatDateLabel(selectedDate, locale) : placeholder}
              </span>
            </span>
          </PopoverTrigger>
          {clearable && selectedDate && !isDisabled && (
            <button
              type="button"
              aria-label="Clear date"
              className="ts-date-picker-clear"
              onClick={() => setSelectedDate(null)}
            >
              <CloseIcon size={13} />
            </button>
          )}
        </div>
        <PopoverContent className="ts-date-picker-popover">
          <Calendar
            selected={selectedDate}
            minDate={minDate}
            maxDate={maxDate}
            locale={locale}
            onSelect={(date) => {
              setSelectedDate(date);
              setOpen(false);
            }}
          />
          <div className="ts-calendar-footer">
            <button
              type="button"
              className="ts-notification-link"
              onClick={() => {
                setSelectedDate(startOfDay(new Date()));
                setOpen(false);
              }}
            >
              Today
            </button>
            {selectedDate && (
              <button
                type="button"
                className="ts-notification-link"
                onClick={() => {
                  setSelectedDate(null);
                  setOpen(false);
                }}
              >
                Clear
              </button>
            )}
          </div>
        </PopoverContent>
      </Popover>
      {name ? (
        <input
          type="hidden"
          name={name}
          value={selectedDate ? selectedDate.toISOString().slice(0, 10) : ''}
        />
      ) : null}
    </div>
  );
}
