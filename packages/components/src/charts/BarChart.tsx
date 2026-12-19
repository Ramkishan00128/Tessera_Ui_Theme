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

export interface BarChartProps {
  title?: ReactNode;
  description?: ReactNode;
  data: readonly ChartDatum[];
  categoryKey: string;
  categoryLabel?: string;
  series: readonly ChartSeries[];
  height?: number;
  stacked?: boolean;
  showLegend?: boolean;
  showTableToggle?: boolean;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  formatValue?: (val: number) => string;
  className?: string;
}

export function BarChart({
  title,
  description,
  data,
  categoryKey,
  categoryLabel = 'Category',
  series,
  height = 260,
  stacked = false,
  showLegend = true,
  showTableToggle = true,
  loading = false,
  error,
  onRetry,
  formatValue = (v) => v.toLocaleString(),
  className,
}: BarChartProps) {
  const [hiddenKeys, setHiddenKeys] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visibleSeries = series.filter((s) => !hiddenKeys.includes(s.key));
  const toggleKey = (key: string) =>
    setHiddenKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  let maxVal = 0;
  for (const row of data) {
    if (stacked) {
      const sum = visibleSeries.reduce((acc, s) => acc + Number(row[s.key] ?? 0), 0);
      if (sum > maxVal) maxVal = sum;
    } else {
      for (const s of visibleSeries) {
        const val = Number(row[s.key] ?? 0);
        if (val > maxVal) maxVal = val;
      }
    }
  }
  const safeMax = maxVal > 0 ? maxVal * 1.12 : 100;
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
          caption={typeof title === 'string' ? title : 'Bar chart data table'}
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
              const idx = series.findIndex((o) => o.key === s.key);
              return {
                key: s.key,
                label: s.label,
                value: formatValue(Number(activeDatum[s.key] ?? 0)),
                color: resolveSeriesColor(idx, s.color),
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
        const slotW = innerW / Math.max(1, data.length);
        const ticks = [0, 0.25, 0.5, 0.75, 1];

        return (
          <svg
            role="group"
            aria-label={typeof title === 'string' ? title : 'Bar chart'}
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

            {data.map((row, rowIdx) => {
              const catLabel = String(row[categoryKey] ?? '');
              const slotX = padLeft + rowIdx * slotW;
              const groupPad = Math.min(12, slotW * 0.2);
              const groupW = Math.max(8, slotW - groupPad * 2);
              let stackedAcc = 0;

              return (
                <g key={`${catLabel}-${rowIdx}`}>
                  {visibleSeries.map((s, sIdx) => {
                    const origIdx = series.findIndex((o) => o.key === s.key);
                    const color = resolveSeriesColor(origIdx, s.color);
                    const val = Number(row[s.key] ?? 0);
                    const barH = Math.max(0, (val / safeMax) * innerH);

                    if (stacked) {
                      const prevH = (stackedAcc / safeMax) * innerH;
                      stackedAcc += val;
                      const y = padTop + innerH - prevH - barH;
                      return (
                        <rect
                          key={s.key}
                          x={slotX + groupPad}
                          y={y}
                          width={groupW}
                          height={barH}
                          rx={3}
                          fill={color}
                          tabIndex={0}
                          role="button"
                          aria-label={`${s.label} for ${catLabel}: ${formatValue(val)}`}
                          className="ts-chart-bar"
                          onFocus={() => setActiveIndex(rowIdx)}
                          onBlur={() => setActiveIndex(null)}
                          onMouseEnter={() => setActiveIndex(rowIdx)}
                          onMouseLeave={() => setActiveIndex(null)}
                        />
                      );
                    }

                    const singleW = Math.max(
                      4,
                      (groupW - (visibleSeries.length - 1) * 3) / Math.max(1, visibleSeries.length),
                    );
                    const barX = slotX + groupPad + sIdx * (singleW + 3);
                    const barY = padTop + innerH - barH;

                    return (
                      <rect
                        key={s.key}
                        x={barX}
                        y={barY}
                        width={singleW}
                        height={barH}
                        rx={3}
                        fill={color}
                        tabIndex={0}
                        role="button"
                        aria-label={`${s.label} for ${catLabel}: ${formatValue(val)}`}
                        className="ts-chart-bar"
                        onFocus={() => setActiveIndex(rowIdx)}
                        onBlur={() => setActiveIndex(null)}
                        onMouseEnter={() => setActiveIndex(rowIdx)}
                        onMouseLeave={() => setActiveIndex(null)}
                      />
                    );
                  })}

                  <text
                    x={slotX + slotW / 2}
                    y={height - 8}
                    textAnchor="middle"
                    className="ts-chart-axis-text"
                  >
                    {catLabel}
                  </text>
                </g>
              );
            })}
          </svg>
        );
      }}
    </ChartContainer>
  );
}
