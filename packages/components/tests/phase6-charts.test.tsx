import { fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { ThemeScope } from '@tessera-ui/core';
import {
  AreaChart,
  BarChart,
  Chart,
  DonutChart,
  LineChart,
  MetricCard,
  PieChart,
  Sparkline,
} from '../src/charts/index.ts';

const DATA = [
  { month: 'Jan', web: 120, api: 80 },
  { month: 'Feb', web: 180, api: 110 },
  { month: 'Mar', web: 240, api: 150 },
];

const SLICES = [
  { id: 'compute', label: 'Compute', value: 60 },
  { id: 'storage', label: 'Storage', value: 40 },
];

describe('Phase 6 — Data Visualization & Metric Components', () => {
  it('renders LineChart, AreaChart, and BarChart with interactive legend filtering, focus tooltips, and HTML table toggle', async () => {
    const { container } = render(
      <div>
        <LineChart
          title="Velocity"
          data={DATA}
          categoryKey="month"
          categoryLabel="Month"
          series={[
            { key: 'web', label: 'Web App' },
            { key: 'api', label: 'Core API' },
          ]}
        />
        <AreaChart
          title="Stacked Area"
          data={DATA}
          categoryKey="month"
          stacked
          series={[
            { key: 'web', label: 'Web App' },
            { key: 'api', label: 'Core API' },
          ]}
        />
        <BarChart
          title="Bar Distribution"
          data={DATA}
          categoryKey="month"
          series={[{ key: 'web', label: 'Web App' }]}
        />
      </div>,
    );

    // Interactive legend toggles series visibility
    const firstLegend = screen.getAllByRole('group', { name: 'Chart series legend' })[0]!;
    const legendBtn = within(firstLegend).getByRole('button', { name: /Core API/ });
    expect(legendBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(legendBtn);
    expect(legendBtn).toHaveAttribute('aria-pressed', 'false');

    // Focusing a data vertex reveals DataTooltip
    const pointBtn = screen.getAllByRole('button', { name: 'Web App for Feb: 180' })[0]!;
    fireEvent.focus(pointBtn);
    expect(screen.getByRole('status')).toHaveTextContent('Feb');

    // Accessible Data Table toggle switches SVG to semantic HTML table
    const tableToggles = screen.getAllByRole('button', { name: /Data table/i });
    fireEvent.click(tableToggles[0]!);
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Month' })).toBeInTheDocument();
    expect(screen.getByText('240')).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders PieChart, DonutChart, Sparkline, MetricCard, unified <Chart />, and loading/error/empty states', async () => {
    const onRetry = vi.fn();

    const { container } = render(
      <ThemeScope theme="minimal" colorScheme="dark">
        <div>
          <PieChart title="Pie Mix" data={SLICES} />
          <DonutChart title="Donut Mix" data={SLICES} centerValue="100%" centerLabel="Total" />
          <Sparkline data={[10, 14, 18, 22]} variant="area" aria-label="Spark trend" />
          <MetricCard
            label="Uptime"
            value="99.98%"
            delta="+0.02%"
            deltaTone="positive"
            sparkline={[99.9, 99.95, 99.98]}
          />
          <Chart
            type="bar"
            title="Unified Bar"
            data={DATA}
            categoryKey="month"
            series={[{ key: 'web', label: 'Web' }]}
          />
          <Chart
            type="line"
            title="External Chart Adapter"
            data={DATA}
            categoryKey="month"
            series={[{ key: 'web', label: 'Web' }]}
            renderExternal={({ series }) => (
              <div>Custom External Render ({series?.length ?? 0})</div>
            )}
          />
          <LineChart
            title="Errored Chart"
            data={[]}
            categoryKey="month"
            series={[{ key: 'web', label: 'Web' }]}
            error="Metrics store unreachable"
            onRetry={onRetry}
          />
        </div>
      </ThemeScope>,
    );

    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('Uptime')).toBeInTheDocument();
    expect(screen.getByText('Custom External Render (1)')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    const results = await axe(container);
    expect(results).toHaveNoViolations();

    const ssrHtml = renderToString(
      <>
        <MetricCard label="Revenue" value="$42k" delta="+8%" />
        <Sparkline data={[1, 3, 2, 5]} />
        <DonutChart title="SSR Donut" data={SLICES} />
      </>,
    );
    expect(ssrHtml).toContain('$42k');
    expect(ssrHtml).toContain('SSR Donut');
  });
});
