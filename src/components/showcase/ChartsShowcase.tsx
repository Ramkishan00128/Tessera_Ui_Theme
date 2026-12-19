import {
  AreaChart,
  BarChart,
  Chart,
  DonutChart,
  LineChart,
  MetricCard,
  PieChart,
  Stack,
} from '@tessera-ui/components';

interface ShowcaseSectionProps {
  surfaceVariant: 'default' | 'glass';
  filterQuery: string;
}

const THROUGHPUT_DATA = [
  { month: 'Jan', web: 420, api: 310, edge: 190 },
  { month: 'Feb', web: 485, api: 340, edge: 230 },
  { month: 'Mar', web: 530, api: 390, edge: 265 },
  { month: 'Apr', web: 590, api: 425, edge: 310 },
  { month: 'May', web: 640, api: 470, edge: 345 },
  { month: 'Jun', web: 720, api: 515, edge: 395 },
];

const SHARE_SLICES = [
  { id: 'compute', label: 'Compute', value: 44 },
  { id: 'storage', label: 'Storage', value: 26 },
  { id: 'egress', label: 'Edge Egress', value: 19 },
  { id: 'cache', label: 'Cache', value: 11 },
];

export function ChartsShowcase({ filterQuery }: ShowcaseSectionProps) {
  const q = filterQuery.trim().toLowerCase();
  const match = (label: string) => !q || label.toLowerCase().includes(q);

  return (
    <Stack gap="lg">
      {match('metric card kpi sparkline trend') && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="Active Workspaces"
            value="14,820"
            delta="+12.4%"
            deltaTone="positive"
            deltaPeriod="vs last 30d"
            sparkline={[92, 98, 104, 111, 118, 126, 134]}
          />
          <MetricCard
            label="Median Render"
            value="4.2 ms"
            delta="-18.0%"
            deltaTone="positive"
            deltaPeriod="p50 frame"
            sparkline={[7.1, 6.4, 5.9, 5.3, 4.8, 4.5, 4.2]}
          />
          <MetricCard
            label="Error Budget Burn"
            value="0.18%"
            delta="+0.04%"
            deltaTone="negative"
            deltaPeriod="24h window"
            sparkline={[0.11, 0.12, 0.14, 0.13, 0.15, 0.17, 0.18]}
          />
          <MetricCard
            label="WCAG AA Coverage"
            value="100%"
            delta="6/6 pairs"
            deltaTone="neutral"
            deltaPeriod="live audit"
            sparkline={[96, 98, 100, 100, 100, 100]}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {match('area chart stacked gradient tooltip legend table') && (
          <AreaChart
            title="Traffic by Surface (AreaChart)"
            description="Token-driven gradient fills with interactive legend filtering and Data Table fallback."
            data={THROUGHPUT_DATA}
            categoryKey="month"
            categoryLabel="Month"
            stacked
            series={[
              { key: 'web', label: 'Web App' },
              { key: 'api', label: 'Core API' },
              { key: 'edge', label: 'Edge Workers' },
            ]}
          />
        )}

        {match('bar chart grouped') && (
          <BarChart
            title="Monthly Throughput (BarChart)"
            description="Keyboard-focusable bars with tabular data tooltips."
            data={THROUGHPUT_DATA}
            categoryKey="month"
            categoryLabel="Month"
            series={[
              { key: 'web', label: 'Web App' },
              { key: 'api', label: 'Core API' },
            ]}
          />
        )}

        {match('line chart smooth') && (
          <LineChart
            title="Request Velocity (LineChart)"
            description="Multi-series smooth SVG curves with focusable vertex points."
            data={THROUGHPUT_DATA}
            categoryKey="month"
            categoryLabel="Month"
            series={[
              { key: 'web', label: 'Web App' },
              { key: 'edge', label: 'Edge Workers' },
            ]}
          />
        )}

        {match('pie donut chart') && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <DonutChart
              title="Allocation (DonutChart)"
              data={SHARE_SLICES}
              size={196}
              centerValue="100%"
              centerLabel="Allocated"
            />
            <PieChart title="Mix (PieChart)" data={SHARE_SLICES} size={196} />
          </div>
        )}
      </div>

      {match('unified chart external adapter') && (
        <Chart
          type="bar"
          title="Unified <Chart type='bar' /> API"
          description="Composable entry point supporting line, area, bar, pie, donut, or external render adapter."
          data={THROUGHPUT_DATA.slice(0, 4)}
          categoryKey="month"
          stacked
          series={[
            { key: 'web', label: 'Web App' },
            { key: 'api', label: 'Core API' },
            { key: 'edge', label: 'Edge Workers' },
          ]}
        />
      )}
    </Stack>
  );
}
