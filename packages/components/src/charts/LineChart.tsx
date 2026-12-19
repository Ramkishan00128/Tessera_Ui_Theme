'use client';

import { useState, type ReactNode } from 'react';
import {
  AccessibleChartTable,
  ChartContainer,
  DataTooltip,
  InteractiveLegend,
  resolveSeriesColor,
  type ChartDatum,
  type ChartSeries,
} from './ChartPrimitive.tsx';

export interface LineChartProps {
  title?: ReactNode;
  description?: ReactNode;
  data: readonly ChartDatum[];
  categoryKey: string;
  categoryLabel?: string;
  series: readonly ChartSeries[];
  height?: number;
  smooth?: boolean;
  showDots?: boolean;
  showLegend?: boolean;
  showTableToggle?: boolean;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  formatValue?: (val: number) => string;
  className?: string;
}

function buildSmoothPath(points: ReadonlyArray<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0]!.x} ${points[0]!.y}`;
  let d = `M ${points[0]!.x.toFixed(2)} ${points[0]!.y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i]!;
    const p1 = points[i + 1]!;
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx.toFixed(2)} ${p0.y.toFixed(2)}, ${cx.toFixed(2)} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

export function LineChart({
  title,
  description,
  data,
  categoryKey,
  categoryLabel = 'Category',
  series,
  height = 260,
  smooth = true,
  showDots = true,
  showLegend = true,
  showTableToggle = true,
  loading = false,
  error,
  onRetry,
  formatValue = (v) => v.toLocaleString(),
  className,
}: LineChartProps) {
  const [hiddenKeys, setHiddenKeys] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visibleSeries = series.filter((s) => !hiddenKeys.includes(s.key));

  const toggleKey = (key: string) => {
    setHiddenKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  let maxVal = 0;
  for (const row of data) {
    for (const s of visibleSeries) {
      const val = Number(row[s.key] ?? 0);
      if (val > maxVal) maxVal = val;
    }
  }
  const safeMax = maxVal > 0 ? maxVal * 1.1 : 100;

  const activeDatum = activeIndex !== null ? data[activeIndex] : undefined;

  return (
    <ChartContainer
      title={title}
      description={description}
      loading={loading}
      error={error}
      onRetry={onRetry}
      empty={data.length === 0}
      showTableToggle={showTableToggle}
      className={className}
      accessibleTable={
        <AccessibleChartTable
          caption={typeof title === 'string' ? title : 'Line chart data table'}
          categoryLabel={categoryLabel}
          data={data}
          categoryKey={categoryKey}
          series={series}
          formatValue={formatValue}
        />
      }
      legend={
        showLegend ? (
          <InteractiveLegend
            items={series.map((s, idx) => ({
              key: s.key,
              label: s.label,
              color: resolveSeriesColor(idx, s.color),
            }))}
            hiddenKeys={hiddenKeys}
            onToggleKey={toggleKey}
          />
        ) : undefined
      }
      tooltip={
        activeDatum ? (
          <DataTooltip
            title={String(activeDatum[categoryKey] ?? '')}
            items={visibleSeries.map((s) => {
              const originalIdx = series.findIndex((o) => o.key === s.key);
              return {
                key: s.key,
                label: s.label,
                value: formatValue(Number(activeDatum[s.key] ?? 0)),
                color: resolveSeriesColor(originalIdx, s.color),
              };
            })}
          />
        ) : undefined
      }
    >
      {({ width }) => {
        const w = Math.max(280, width);
        const padLeft = 44;
        const padRight = 18;
        const padTop = 16;
        const padBottom = 30;
        const innerW = Math.max(80, w - padLeft - padRight);
        const innerH = Math.max(80, height - padTop - padBottom);
        const ticks = [0, 0.25, 0.5, 0.75, 1];

        return (
          <svg
            role="group"
            aria-label={typeof title === 'string' ? title : 'Line chart'}
            viewBox={`0 0 ${w} ${height}`}
            className="ts-chart-svg"
          >
            {ticks.map((t) => {
              const y = padTop + innerH - t * innerH;
              return (
                <g key={t}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={w - padRight}
                    y2={y}
                    className="ts-chart-gridline"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="ts-chart-axis-text ts-numeric"
                  >
                    {formatValue(Math.round(safeMax * t))}
                  </text>
                </g>
              );
            })}

            {data.map((row, idx) => {
              const x =
                data.length <= 1
                  ? padLeft + innerW / 2
                  : padLeft + (idx / (data.length - 1)) * innerW;
              return (
                <text
                  key={`${String(row[categoryKey] ?? idx)}-${idx}`}
                  x={x}
                  y={height - 8}
                  textAnchor="middle"
                  className="ts-chart-axis-text"
                >
                  {String(row[categoryKey] ?? '')}
                </text>
              );
            })}

            {visibleSeries.map((s) => {
              const originalIdx = series.findIndex((o) => o.key === s.key);
              const color = resolveSeriesColor(originalIdx, s.color);
              const points = data.map((row, idx) => {
                const val = Number(row[s.key] ?? 0);
                const x =
                  data.length <= 1
                    ? padLeft + innerW / 2
                    : padLeft + (idx / (data.length - 1)) * innerW;
                const y = padTop + innerH - (val / safeMax) * innerH;
                return { x, y, val, label: String(row[categoryKey] ?? '') };
              });
              const pathD = smooth
                ? buildSmoothPath(points)
                : points
                    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
                    .join(' ');

              return (
                <g key={s.key}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={color}
                    strokeWidth={2.25}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {showDots &&
                    points.map((pt, idx) => (
                      <circle
                        key={`${s.key}-${idx}`}
                        cx={pt.x}
                        cy={pt.y}
                        r={activeIndex === idx ? 5 : 3.5}
                        fill={color}
                        tabIndex={0}
                        role="button"
                        aria-label={`${s.label} for ${pt.label}: ${formatValue(pt.val)}`}
                        className="ts-chart-point"
                        onFocus={() => setActiveIndex(idx)}
                        onBlur={() => setActiveIndex(null)}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onMouseLeave={() => setActiveIndex(null)}
                      />
                    ))}
                </g>
              );
            })}
          </svg>
        );
      }}
    </ChartContainer>
  );
}
