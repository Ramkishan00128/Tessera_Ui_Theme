'use client';

import type { ReactNode } from 'react';
import { AreaChart, type AreaChartProps } from './AreaChart.tsx';
import { BarChart, type BarChartProps } from './BarChart.tsx';
import type { ChartDatum, ChartSeries } from './ChartPrimitive.tsx';
import { LineChart, type LineChartProps } from './LineChart.tsx';
import { DonutChart, PieChart, type PieChartSlice } from './PieChart.tsx';

export type ChartKind = 'line' | 'area' | 'bar' | 'pie' | 'donut';

export interface ChartExternalAdapterContext {
  type: ChartKind;
  data: readonly ChartDatum[] | readonly PieChartSlice[];
  series?: readonly ChartSeries[];
  categoryKey?: string;
}

export type ChartProps = (
  | ({ type: 'line' } & LineChartProps)
  | ({ type: 'area' } & AreaChartProps)
  | ({ type: 'bar' } & BarChartProps)
  | ({ type: 'pie' | 'donut' } & {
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
    })
) & {
  renderExternal?: (context: ChartExternalAdapterContext) => ReactNode;
};

export function Chart({ renderExternal, ...props }: ChartProps) {
  if (renderExternal) {
    return (
      <>
        {renderExternal({
          type: props.type,
          data: props.data,
          series: 'series' in props ? props.series : undefined,
          categoryKey: 'categoryKey' in props ? props.categoryKey : undefined,
        })}
      </>
    );
  }

  switch (props.type) {
    case 'line': {
      const { type: _t, ...rest } = props;
      return <LineChart {...rest} />;
    }
    case 'area': {
      const { type: _t, ...rest } = props;
      return <AreaChart {...rest} />;
    }
    case 'bar': {
      const { type: _t, ...rest } = props;
      return <BarChart {...rest} />;
    }
    case 'pie': {
      const { type: _t, ...rest } = props;
      return <PieChart {...rest} />;
    }
    case 'donut': {
      const { type: _t, ...rest } = props;
      return <DonutChart {...rest} />;
    }
  }
}
