import { useState } from 'react';
import {
  COMPONENT_INVENTORY,
  Heading,
  Numeric,
  SearchInput,
  Stack,
  Tabs,
  TabsList,
  TabsTrigger,
  Text,
  type ComponentCategory,
} from '@tessera-ui/components';
import { BasicShowcase } from './showcase/BasicShowcase.tsx';
import { FeedbackShowcase } from './showcase/FeedbackShowcase.tsx';
import { FormsShowcase } from './showcase/FormsShowcase.tsx';
import { InventoryTable } from './showcase/InventoryTable.tsx';
import { LayoutShowcase } from './showcase/LayoutShowcase.tsx';
import { NavigationShowcase } from './showcase/NavigationShowcase.tsx';

interface ComponentShowcaseProps {
  surfaceVariant: 'default' | 'glass';
}

type CategoryTab = 'all' | ComponentCategory | 'inventory';

export function ComponentShowcase({ surfaceVariant }: ComponentShowcaseProps) {
  const [activeTab, setActiveTab] = useState<CategoryTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const counts = {
    all: COMPONENT_INVENTORY.length,
    basic: COMPONENT_INVENTORY.filter((c) => c.category === 'basic').length,
    form: COMPONENT_INVENTORY.filter((c) => c.category === 'form').length,
    navigation: COMPONENT_INVENTORY.filter((c) => c.category === 'navigation').length,
    feedback: COMPONENT_INVENTORY.filter((c) => c.category === 'feedback').length,
    layout: COMPONENT_INVENTORY.filter((c) => c.category === 'layout').length,
  };

  return (
    <main className="mx-auto flex max-w-[86rem] flex-col gap-6 p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-5 md:flex-row md:items-end">
        <div>
          <Text role="caption" className="uppercase tracking-wider">
            Phase 5 · Core Component Library
          </Text>
          <Heading level={1} display size="xl" className="mt-1">
            Production Component Suite
          </Heading>
          <Text role="body" tone="secondary" className="mt-1 max-w-2xl">
            <Numeric size="md">{counts.all}</Numeric> accessible, responsive, token-driven React
            components with interactive states, TypeScript APIs, and dark-mode parity.
          </Text>
        </div>

        <div className="w-full md:w-80">
          <SearchInput
            aria-label="Filter components"
            placeholder="Filter components (e.g. Select, Dialog, Grid)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery('')}
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as CategoryTab)}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="all">
            All (<Numeric size="sm">{counts.all}</Numeric>)
          </TabsTrigger>
          <TabsTrigger value="basic">
            Basic (<Numeric size="sm">{counts.basic}</Numeric>)
          </TabsTrigger>
          <TabsTrigger value="form">
            Forms (<Numeric size="sm">{counts.form}</Numeric>)
          </TabsTrigger>
          <TabsTrigger value="navigation">
            Navigation (<Numeric size="sm">{counts.navigation}</Numeric>)
          </TabsTrigger>
          <TabsTrigger value="feedback">
            Feedback (<Numeric size="sm">{counts.feedback}</Numeric>)
          </TabsTrigger>
          <TabsTrigger value="layout">
            Layout (<Numeric size="sm">{counts.layout}</Numeric>)
          </TabsTrigger>
          <TabsTrigger value="inventory">Verification Matrix</TabsTrigger>
        </TabsList>
      </Tabs>

      {activeTab === 'inventory' ? (
        <InventoryTable categoryFilter="all" searchQuery={searchQuery} />
      ) : (
        <Stack gap="xl">
          {(activeTab === 'all' || activeTab === 'basic') && (
            <section aria-labelledby="sec-basic" className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between">
                <Heading id="sec-basic" level={2} size="lg">
                  Basic Components (<Numeric size="md">{counts.basic}</Numeric>)
                </Heading>
              </div>
              <BasicShowcase surfaceVariant={surfaceVariant} filterQuery={searchQuery} />
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'form') && (
            <section aria-labelledby="sec-form" className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between">
                <Heading id="sec-form" level={2} size="lg">
                  Form Components &amp; RHF/Zod (<Numeric size="md">{counts.form}</Numeric>)
                </Heading>
              </div>
              <FormsShowcase surfaceVariant={surfaceVariant} filterQuery={searchQuery} />
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'navigation') && (
            <section aria-labelledby="sec-nav" className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between">
                <Heading id="sec-nav" level={2} size="lg">
                  Navigation Components (<Numeric size="md">{counts.navigation}</Numeric>)
                </Heading>
              </div>
              <NavigationShowcase surfaceVariant={surfaceVariant} filterQuery={searchQuery} />
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'feedback') && (
            <section aria-labelledby="sec-feedback" className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between">
                <Heading id="sec-feedback" level={2} size="lg">
                  Feedback &amp; Overlay Components (<Numeric size="md">{counts.feedback}</Numeric>)
                </Heading>
              </div>
              <FeedbackShowcase surfaceVariant={surfaceVariant} filterQuery={searchQuery} />
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'layout') && (
            <section aria-labelledby="sec-layout" className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between">
                <Heading id="sec-layout" level={2} size="lg">
                  Layout Components (<Numeric size="md">{counts.layout}</Numeric>)
                </Heading>
              </div>
              <LayoutShowcase surfaceVariant={surfaceVariant} filterQuery={searchQuery} />
            </section>
          )}
        </Stack>
      )}
    </main>
  );
}
