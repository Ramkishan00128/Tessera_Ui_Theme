'use client';

import { useId, useState, type ReactNode } from 'react';
import {
  AccessibleChartTable,
  ChartContainer,
  DataTooltip,
  InteractiveLegend,
  resolveSeriesColor,
  type ChartDatum,
  type ChartSeries,
} from './ChartPrimitive.tsx';

export interface AreaChartProps {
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

export function AreaChart({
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
}: AreaChartProps) {
  const uid = useId().replace(/:/g, '');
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
          caption={typeof title === 'string' ? title : 'Area chart data table'}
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
        const baselineY = padTop + innerH;
        const ticks = [0, 0.25, 0.5, 0.75, 1];
        const cumulative = data.map(() => 0);

        return (
          <svg
            role="group"
            aria-label={typeof title === 'string' ? title : 'Area chart'}
            viewBox={`0 0 ${w} ${height}`}
            className="ts-chart-svg"
          >
            <defs>
              {visibleSeries.map((s) => {
                const origIdx = series.findIndex((o) => o.key === s.key);
                const color = resolveSeriesColor(origIdx, s.color);
                return (
                  <linearGradient
                    key={s.key}
                    id={`${uid}-grad-${s.key}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={color} stopOpacity={0.34} />
                    <stop offset="100%" stopColor={color} stopOpacity={0.02} />
                  </linearGradient>
                );
              })}
            </defs>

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
              const origIdx = series.findIndex((o) => o.key === s.key);
              const color = resolveSeriesColor(origIdx, s.color);
              const topPts: Array<{ x: number; y: number; val: number; label: string }> = [];
              const basePts: Array<{ x: number; y: number }> = [];

              data.forEach((row, idx) => {
                const raw = Number(row[s.key] ?? 0);
                const prevBase = stacked ? (cumulative[idx] ?? 0) : 0;
                const nextTop = prevBase + raw;
                if (stacked) cumulative[idx] = nextTop;

                const x =
                  data.length <= 1
                    ? padLeft + innerW / 2
                    : padLeft + (idx / (data.length - 1)) * innerW;
                const topY = padTop + innerH - (nextTop / safeMax) * innerH;
                const lowY = stacked ? padTop + innerH - (prevBase / safeMax) * innerH : baselineY;

                topPts.push({ x, y: topY, val: raw, label: String(row[categoryKey] ?? '') });
                basePts.push({ x, y: lowY });
              });

              const lineD = topPts
                .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
                .join(' ');
              const areaD = `${lineD} ${[...basePts]
                .reverse()
                .map((p) => `L ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
                .join(' ')} Z`;

              return (
                <g key={s.key}>
                  <path d={areaD} fill={`url(#${uid}-grad-${s.key})`} />
                  <path d={lineD} fill="none" stroke={color} strokeWidth={2} />
                  {topPts.map((pt, idx) => (
                    <circle
                      key={`${s.key}-${idx}`}
                      cx={pt.x}
                      cy={pt.y}
                      r={activeIndex === idx ? 4.5 : 3}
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
