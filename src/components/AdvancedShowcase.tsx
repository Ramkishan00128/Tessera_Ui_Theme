import { useState } from 'react';
import {
  ADVANCED_COMPONENT_INVENTORY,
  Badge,
  Heading,
  Numeric,
  SearchInput,
  Stack,
  Tabs,
  TabsList,
  TabsTrigger,
  Text,
  type AdvancedComponentCategory,
} from '@tessera-ui/components';
import { ChartsShowcase } from './showcase/ChartsShowcase.tsx';
import { DataShowcase } from './showcase/DataShowcase.tsx';
import { InteractionsShowcase } from './showcase/InteractionsShowcase.tsx';
import { SignatureShowcase } from './showcase/SignatureShowcase.tsx';

interface AdvancedShowcaseProps {
  surfaceVariant: 'default' | 'glass';
}

type AdvancedTab = 'all' | AdvancedComponentCategory | 'inventory';

export function AdvancedShowcase({ surfaceVariant }: AdvancedShowcaseProps) {
  const [activeTab, setActiveTab] = useState<AdvancedTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const counts = {
    all: ADVANCED_COMPONENT_INVENTORY.length,
    data: ADVANCED_COMPONENT_INVENTORY.filter((c) => c.category === 'data').length,
    interaction: ADVANCED_COMPONENT_INVENTORY.filter((c) => c.category === 'interaction').length,
    chart: ADVANCED_COMPONENT_INVENTORY.filter((c) => c.category === 'chart').length,
    signature: ADVANCED_COMPONENT_INVENTORY.filter((c) => c.category === 'signature').length,
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredInventory = ADVANCED_COMPONENT_INVENTORY.filter(
    (item) =>
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.exports.some((e) => e.toLowerCase().includes(q)),
  );

  return (
    <main className="mx-auto flex max-w-[86rem] flex-col gap-6 p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-5 md:flex-row md:items-end">
        <div>
          <Text role="caption" className="uppercase tracking-wider">
            Phase 6 · Advanced Components &amp; Signature Experiences
          </Text>
          <Heading level={1} display size="xl" className="mt-1">
            Advanced &amp; Signature Suite
          </Heading>
          <Text role="body" tone="secondary" className="mt-1 max-w-2xl">
            <Numeric size="md">{counts.all}</Numeric> complex data tables, virtualized grids,
            workflow builders, accessible SVG charts, and interactive visual surfaces.
          </Text>
        </div>

        <div className="w-full md:w-80">
          <SearchInput
            aria-label="Filter advanced components"
            placeholder="Filter advanced (e.g. DataGrid, Kanban, Chart)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery('')}
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as AdvancedTab)}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="all">
            All (<Numeric size="sm">{counts.all}</Numeric>)
          </TabsTrigger>
          <TabsTrigger value="data">
            Data (<Numeric size="sm">{counts.data}</Numeric>)
          </TabsTrigger>
          <TabsTrigger value="interaction">
            Interactions (<Numeric size="sm">{counts.interaction}</Numeric>)
          </TabsTrigger>
          <TabsTrigger value="chart">
            Charts (<Numeric size="sm">{counts.chart}</Numeric>)
          </TabsTrigger>
          <TabsTrigger value="signature">
            Signature (<Numeric size="sm">{counts.signature}</Numeric>)
          </TabsTrigger>
          <TabsTrigger value="inventory">Phase 6 Matrix</TabsTrigger>
        </TabsList>
      </Tabs>

      {activeTab === 'inventory' ? (
        <div className="overflow-x-auto rounded-[var(--ts-radius-surface)] border border-border-subtle bg-surface">
          <table className="ts-table">
            <thead className="ts-table-head">
              <tr>
                <th className="ts-table-header-cell">Component Suite</th>
                <th className="ts-table-header-cell">Category</th>
                <th className="ts-table-header-cell">Exports</th>
                <th className="ts-table-header-cell">Status</th>
              </tr>
            </thead>
            <tbody className="ts-table-body">
              {filteredInventory.map((item) => (
                <tr key={item.id} className="ts-table-row">
                  <td className="ts-table-cell font-medium">{item.name}</td>
                  <td className="ts-table-cell capitalize text-ink-secondary">{item.category}</td>
                  <td className="ts-table-cell font-mono text-xs text-ink-secondary">
                    {item.exports.join(', ')}
                  </td>
                  <td className="ts-table-cell">
                    <Badge tone="success">{item.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Stack gap="xl">
          {(activeTab === 'all' || activeTab === 'data') && (
            <section aria-labelledby="sec-adv-data" className="flex flex-col gap-3">
              <Heading id="sec-adv-data" level={2} size="lg">
                Advanced Data &amp; Virtualization (<Numeric size="md">{counts.data}</Numeric>)
              </Heading>
              <DataShowcase surfaceVariant={surfaceVariant} filterQuery={searchQuery} />
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'interaction') && (
            <section aria-labelledby="sec-adv-int" className="flex flex-col gap-3">
              <Heading id="sec-adv-int" level={2} size="lg">
                Advanced Interactions &amp; Workflows (
                <Numeric size="md">{counts.interaction}</Numeric>)
              </Heading>
              <InteractionsShowcase surfaceVariant={surfaceVariant} filterQuery={searchQuery} />
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'chart') && (
            <section aria-labelledby="sec-adv-chart" className="flex flex-col gap-3">
              <Heading id="sec-adv-chart" level={2} size="lg">
                Data Visualization &amp; Metrics (<Numeric size="md">{counts.chart}</Numeric>)
              </Heading>
              <ChartsShowcase surfaceVariant={surfaceVariant} filterQuery={searchQuery} />
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'signature') && (
            <section aria-labelledby="sec-adv-sig" className="flex flex-col gap-3">
              <Heading id="sec-adv-sig" level={2} size="lg">
                Signature Visual Experiences (<Numeric size="md">{counts.signature}</Numeric>)
              </Heading>
              <SignatureShowcase surfaceVariant={surfaceVariant} filterQuery={searchQuery} />
            </section>
          )}
        </Stack>
      )}
    </main>
  );
}
