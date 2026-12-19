'use client';

import { useState, type ReactNode } from 'react';
import {
  AccessibleChartTable,
  ChartContainer,
  DataTooltip,
  InteractiveLegend,
  resolveSeriesColor,
} from './ChartPrimitive.tsx';

export interface PieChartSlice {
  id: string;
  label: string;
  value: number;
  color?: string;
}

export interface PieChartProps {
  title?: ReactNode;
  description?: ReactNode;
  data: readonly PieChartSlice[];
  size?: number;
  innerRadiusRatio?: number;
  centerLabel?: ReactNode;
  centerValue?: ReactNode;
  showLegend?: boolean;
  showTableToggle?: boolean;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  formatValue?: (val: number) => string;
  className?: string;
}

function describeArcSlice(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number,
): string {
  const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const x1 = cx + outerR * Math.cos(rad(startAngle));
  const y1 = cy + outerR * Math.sin(rad(startAngle));
  const x2 = cx + outerR * Math.cos(rad(endAngle));
  const y2 = cy + outerR * Math.sin(rad(endAngle));
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  if (innerR <= 0) {
    return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
  }

  const ix1 = cx + innerR * Math.cos(rad(endAngle));
  const iy1 = cy + innerR * Math.sin(rad(endAngle));
  const ix2 = cx + innerR * Math.cos(rad(startAngle));
  const iy2 = cy + innerR * Math.sin(rad(startAngle));

  return [
    `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    `L ${ix1.toFixed(2)} ${iy1.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix2.toFixed(2)} ${iy2.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export function PieChart({
  title,
  description,
  data,
  size = 220,
  innerRadiusRatio = 0,
  centerLabel,
  centerValue,
  showLegend = true,
  showTableToggle = true,
  loading = false,
  error,
  onRetry,
  formatValue = (v) => v.toLocaleString(),
  className,
}: PieChartProps) {
  const [hiddenKeys, setHiddenKeys] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const visibleSlices = data.filter((s) => !hiddenKeys.includes(s.id) && s.value > 0);
  const total = visibleSlices.reduce((acc, s) => acc + s.value, 0);

  const toggleKey = (key: string) =>
    setHiddenKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const activeSlice = data.find((s) => s.id === activeId);

  const computedAngles = visibleSlices.reduce<
    Array<{
      slice: PieChartSlice;
      origIdx: number;
      startAngle: number;
      endAngle: number;
    }>
  >((acc, slice) => {
    const prevEnd = acc.length > 0 ? acc[acc.length - 1]!.endAngle : 0;
    const sweep = total > 0 ? (slice.value / total) * 359.95 : 0;
    const origIdx = data.findIndex((d) => d.id === slice.id);
    acc.push({
      slice,
      origIdx,
      startAngle: prevEnd,
      endAngle: prevEnd + sweep,
    });
    return acc;
  }, []);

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
          caption={typeof title === 'string' ? title : 'Pie chart data'}
          categoryLabel="Segment"
          categoryKey="label"
          data={data.map((d) => ({ label: d.label, value: d.value }))}
          series={[{ key: 'value', label: 'Value' }]}
          formatValue={formatValue}
        />
      }
      legend={
        showLegend ? (
          <InteractiveLegend
            items={data.map((s, idx) => ({
              key: s.id,
              label: s.label,
              value: formatValue(s.value),
              color: resolveSeriesColor(idx, s.color),
            }))}
            hiddenKeys={hiddenKeys}
            onToggleKey={toggleKey}
          />
        ) : undefined
      }
      tooltip={
        activeSlice ? (
          <DataTooltip
            title={activeSlice.label}
            items={[
              {
                key: activeSlice.id,
                label: 'Share',
                value: `${formatValue(activeSlice.value)} (${total > 0 ? ((activeSlice.value / total) * 100).toFixed(1) : 0}%)`,
                color: resolveSeriesColor(
                  data.findIndex((d) => d.id === activeSlice.id),
                  activeSlice.color,
                ),
              },
            ]}
          />
        ) : undefined
      }
    >
      {() => {
        const half = size / 2;
        const outerR = Math.max(40, half - 12);
        const innerR = outerR * Math.max(0, Math.min(0.82, innerRadiusRatio));

        return (
          <div className="ts-pie-stage">
            <svg
              role="group"
              aria-label={typeof title === 'string' ? title : 'Pie chart'}
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              className="ts-pie-svg"
            >
              {computedAngles.map(({ slice, origIdx, startAngle, endAngle }) => {
                const color = resolveSeriesColor(origIdx, slice.color);
                const d = describeArcSlice(half, half, outerR, innerR, startAngle, endAngle);
                const pct = total > 0 ? ((slice.value / total) * 100).toFixed(1) : '0';
                return (
                  <path
                    key={slice.id}
                    d={d}
                    fill={color}
                    tabIndex={0}
                    role="button"
                    aria-label={`${slice.label}: ${formatValue(slice.value)} (${pct}%)`}
                    className={cxSlice(activeId === slice.id)}
                    onFocus={() => setActiveId(slice.id)}
                    onBlur={() => setActiveId(null)}
                    onMouseEnter={() => setActiveId(slice.id)}
                    onMouseLeave={() => setActiveId(null)}
                  />
                );
              })}
            </svg>

            {innerR > 0 && (centerValue !== undefined || centerLabel !== undefined) && (
              <div className="ts-donut-center">
                {centerValue !== undefined && (
                  <div className="ts-donut-center-value ts-numeric">{centerValue}</div>
                )}
                {centerLabel !== undefined && (
                  <div className="ts-donut-center-label">{centerLabel}</div>
                )}
              </div>
            )}
          </div>
        );
      }}
    </ChartContainer>
  );
}

function cxSlice(active: boolean): string {
  return active ? 'ts-chart-slice ts-chart-slice--active' : 'ts-chart-slice';
}

export type DonutChartProps = Omit<PieChartProps, 'innerRadiusRatio'> & {
  innerRadiusRatio?: number;
};

export function DonutChart({ innerRadiusRatio = 0.62, ...rest }: DonutChartProps) {
  return <PieChart innerRadiusRatio={innerRadiusRatio} {...rest} />;
}
