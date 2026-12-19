'use client';

import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { BarChartIcon, TableIcon } from '@tessera-ui/icons';
import { cx } from '@tessera-ui/utils';
import { EmptyState, ErrorState, LoadingState } from '../feedback/StateViews.tsx';

export const CHART_SERIES_COLORS = [
  'var(--ts-chart-1, var(--ts-accent-solid))',
  'var(--ts-chart-2, var(--ts-info-solid))',
  'var(--ts-chart-3, var(--ts-success-solid))',
  'var(--ts-chart-4, var(--ts-warning-solid))',
  'var(--ts-chart-5, var(--ts-danger-solid))',
] as const;

export function resolveSeriesColor(index: number, explicit?: string): string {
  return explicit ?? CHART_SERIES_COLORS[index % CHART_SERIES_COLORS.length]!;
}

export interface ChartSeries {
  key: string;
  label: string;
  color?: string;
}

export type ChartDatum = Record<string, string | number>;

export interface DataTooltipItem {
  key: string;
  label: string;
  value: string | number;
  color: string;
}

export interface DataTooltipProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  items: readonly DataTooltipItem[];
  visible?: boolean;
}

export function DataTooltip({
  title,
  items,
  visible = true,
  className,
  ...rest
}: DataTooltipProps) {
  if (!visible || items.length === 0) return null;

  return (
    <div role="status" aria-live="polite" className={cx('ts-chart-tooltip', className)} {...rest}>
      <div className="ts-chart-tooltip-title">{title}</div>
      <div className="ts-chart-tooltip-list">
        {items.map((item) => (
          <div key={item.key} className="ts-chart-tooltip-row">
            <span className="ts-chart-legend-swatch" style={{ backgroundColor: item.color }} />
            <span className="ts-chart-tooltip-label">{item.label}</span>
            <span className="ts-chart-tooltip-value ts-numeric">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface InteractiveLegendItem {
  key: string;
  label: string;
  color: string;
  value?: string | number;
}

export interface InteractiveLegendProps extends HTMLAttributes<HTMLDivElement> {
  items: readonly InteractiveLegendItem[];
  hiddenKeys: readonly string[];
  onToggleKey: (key: string) => void;
}

export function InteractiveLegend({
  items,
  hiddenKeys,
  onToggleKey,
  className,
  ...rest
}: InteractiveLegendProps) {
  const hiddenSet = new Set(hiddenKeys);
  return (
    <div
      role="group"
      aria-label="Chart series legend"
      className={cx('ts-chart-legend', className)}
      {...rest}
    >
      {items.map((item) => {
        const hidden = hiddenSet.has(item.key);
        return (
          <button
            key={item.key}
            type="button"
            aria-pressed={!hidden}
            className={cx('ts-chart-legend-item', hidden && 'ts-chart-legend-item--hidden')}
            onClick={() => onToggleKey(item.key)}
          >
            <span
              className="ts-chart-legend-swatch"
              style={{ backgroundColor: item.color }}
              aria-hidden="true"
            />
            <span className="ts-chart-legend-label">{item.label}</span>
            {item.value !== undefined && (
              <span className="ts-chart-legend-val ts-numeric">{item.value}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export interface AccessibleChartTableProps {
  caption: string;
  categoryLabel: string;
  data: readonly ChartDatum[];
  categoryKey: string;
  series: readonly ChartSeries[];
  formatValue?: (val: number) => string;
}

export function AccessibleChartTable({
  caption,
  categoryLabel,
  data,
  categoryKey,
  series,
  formatValue = (val) => val.toLocaleString(),
}: AccessibleChartTableProps) {
  return (
    <div className="ts-chart-table-wrap">
      <table className="ts-table ts-chart-table">
        <caption className="ts-sr-only">{caption}</caption>
        <thead className="ts-table-head">
          <tr>
            <th scope="col" className="ts-table-header-cell">
              {categoryLabel}
            </th>
            {series.map((s) => (
              <th key={s.key} scope="col" className="ts-table-header-cell ts-table-cell--right">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="ts-table-body">
          {data.map((row, idx) => (
            <tr key={`${String(row[categoryKey] ?? idx)}-${idx}`} className="ts-table-row">
              <td className="ts-table-cell">{String(row[categoryKey] ?? '')}</td>
              {series.map((s) => {
                const raw = Number(row[s.key] ?? 0);
                return (
                  <td key={s.key} className="ts-table-cell ts-table-cell--right ts-numeric">
                    {formatValue(raw)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface ChartContainerProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title' | 'children'
> {
  title?: ReactNode;
  description?: ReactNode;
  loading?: boolean;
  error?: string | ReactNode;
  onRetry?: () => void;
  empty?: boolean;
  emptyTitle?: string;
  showTableToggle?: boolean;
  tableView?: boolean;
  onTableViewChange?: (showTable: boolean) => void;
  accessibleTable?: ReactNode;
  legend?: ReactNode;
  tooltip?: ReactNode;
  children: (size: { width: number }) => ReactNode;
  ref?: Ref<HTMLDivElement>;
}

export function ChartContainer({
  title,
  description,
  loading = false,
  error,
  onRetry,
  empty = false,
  emptyTitle = 'No chart data',
  showTableToggle = true,
  tableView: controlledTableView,
  onTableViewChange,
  accessibleTable,
  legend,
  tooltip,
  className,
  children,
  ref,
  ...rest
}: ChartContainerProps) {
  const [uncontrolledTableView, setUncontrolledTableView] = useState(false);
  const [width, setWidth] = useState(560);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);

  const tableView = controlledTableView ?? uncontrolledTableView;

  const setTableView = (next: boolean) => {
    if (controlledTableView === undefined) setUncontrolledTableView(next);
    onTableViewChange?.(next);
  };

  useEffect(() => {
    const el = canvasWrapRef.current;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0) setWidth(el.clientWidth);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(measure);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section ref={ref} className={cx('ts-chart-card', className)} {...rest}>
      {(title || description || (showTableToggle && accessibleTable)) && (
        <header className="ts-chart-header">
          <div className="ts-chart-titles">
            {title && <h3 className="ts-chart-title">{title}</h3>}
            {description && <p className="ts-chart-desc">{description}</p>}
          </div>

          {showTableToggle && accessibleTable && (
            <button
              type="button"
              aria-pressed={tableView}
              className="ts-chart-table-toggle"
              onClick={() => setTableView(!tableView)}
            >
              {tableView ? <BarChartIcon size={14} /> : <TableIcon size={14} />}
              <span>{tableView ? 'Chart view' : 'Data table'}</span>
            </button>
          )}
        </header>
      )}

      {error ? (
        <ErrorState
          size="sm"
          title="Chart render error"
          description={typeof error === 'string' ? error : 'Unable to compute chart geometry.'}
          onRetry={onRetry}
        />
      ) : loading ? (
        <LoadingState size="sm" mode="skeleton" title="Computing series..." />
      ) : empty ? (
        <EmptyState
          size="sm"
          title={emptyTitle}
          description="Provide data points to render chart."
        />
      ) : tableView && accessibleTable ? (
        accessibleTable
      ) : (
        <div ref={canvasWrapRef} className="ts-chart-canvas-wrap">
          {children({ width })}
          {tooltip && <div className="ts-chart-tooltip-slot">{tooltip}</div>}
        </div>
      )}

      {!loading && !error && !empty && !tableView && legend}
    </section>
  );
}
