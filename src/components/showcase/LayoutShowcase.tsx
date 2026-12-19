import { useState } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
  AspectRatio,
  Badge,
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Container,
  Flex,
  Grid,
  GridItem,
  HStack,
  Numeric,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollArea,
  Spacer,
  Stack,
  Text,
  VStack,
} from '@tessera-ui/components';
import { ComponentDocCard } from './ShowcaseShell.tsx';

interface ShowcaseSectionProps {
  surfaceVariant: 'default' | 'glass';
  filterQuery: string;
}

const matchesFilter = (q: string, name: string, summary: string) => {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return name.toLowerCase().includes(needle) || summary.toLowerCase().includes(needle);
};

export function LayoutShowcase({ surfaceVariant, filterQuery }: ShowcaseSectionProps) {
  const [containerSize, setContainerSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [stackDir, setStackDir] = useState<'horizontal' | 'vertical'>('horizontal');
  const [ratio, setRatio] = useState(16 / 9);
  const [panelSizes, setPanelSizes] = useState([38, 62]);
  const [collapsibleOpen, setCollapsibleOpen] = useState(true);
  const [accordionValue, setAccordionValue] = useState('tokens');

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {matchesFilter(filterQuery, 'Container', 'max width centered responsive padding') && (
        <ComponentDocCard
          id="container"
          name="Container"
          category="Layout"
          description="Centered responsive width wrapper across sm, md, lg, xl, 2xl, and full viewport bounds."
          surfaceVariant={surfaceVariant}
          defaultView={
            <Container
              size="sm"
              className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface py-3"
            >
              <Text size="sm">Centered Container (size=&quot;sm&quot;)</Text>
            </Container>
          }
          interactiveView={
            <Stack gap="sm">
              <div className="flex gap-1.5">
                {(['sm', 'md', 'lg'] as const).map((sz) => (
                  <Button
                    key={sz}
                    size="sm"
                    variant={containerSize === sz ? 'solid' : 'outline'}
                    onClick={() => setContainerSize(sz)}
                  >
                    {sz}
                  </Button>
                ))}
              </div>
              <Container
                size={containerSize}
                padding="sm"
                className="rounded-[var(--ts-radius-control)] border border-border-default bg-surface"
              >
                <Text size="sm">
                  Active max-width preset: <strong>{containerSize}</strong>
                </Text>
              </Container>
            </Stack>
          }
          tsCode={`import { Container } from '@tessera-ui/components';\n\n<Container size="xl" padding="md">...</Container>`}
        />
      )}

      {matchesFilter(filterQuery, 'Stack', 'HStack VStack Box gap spacing direction') && (
        <ComponentDocCard
          id="stack"
          name="Stack"
          category="Layout"
          description="Composable Flex spacing primitive with directional HStack, VStack, and Box helpers."
          surfaceVariant={surfaceVariant}
          defaultView={
            <VStack gap="xs">
              <div className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface px-3 py-1.5 text-xs">
                Item 1
              </div>
              <div className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface px-3 py-1.5 text-xs">
                Item 2
              </div>
            </VStack>
          }
          variantsView={
            <HStack gap="sm" wrap>
              <Badge>HStack A</Badge>
              <Badge tone="info">HStack B</Badge>
              <Badge tone="success">HStack C</Badge>
            </HStack>
          }
          interactiveView={
            <Stack gap="sm">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={stackDir === 'horizontal' ? 'solid' : 'outline'}
                  onClick={() => setStackDir('horizontal')}
                >
                  Horizontal
                </Button>
                <Button
                  size="sm"
                  variant={stackDir === 'vertical' ? 'solid' : 'outline'}
                  onClick={() => setStackDir('vertical')}
                >
                  Vertical
                </Button>
              </div>
              <Stack direction={stackDir} gap="sm" wrap>
                {['Alpha', 'Beta', 'Gamma'].map((label) => (
                  <div
                    key={label}
                    className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface px-3 py-2 text-xs font-medium"
                  >
                    {label}
                  </div>
                ))}
              </Stack>
            </Stack>
          }
          tsCode={`import { Stack, HStack, VStack, Box } from '@tessera-ui/components';`}
        />
      )}

      {matchesFilter(filterQuery, 'Grid', 'responsive columns auto-fit GridItem span') && (
        <ComponentDocCard
          id="grid"
          name="Grid"
          category="Layout"
          description="Responsive CSS grid supporting breakpoint columns, minChildWidth auto-fit, and GridItem spanning."
          surfaceVariant={surfaceVariant}
          defaultView={
            <Grid columns={3} gap="sm">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface p-2.5 text-center text-xs"
                >
                  Col {n}
                </div>
              ))}
            </Grid>
          }
          variantsView={
            <Grid minChildWidth="110px" gap="sm">
              {['Auto 1', 'Auto 2', 'Auto 3', 'Auto 4'].map((t) => (
                <div
                  key={t}
                  className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface p-2.5 text-center text-xs"
                >
                  {t}
                </div>
              ))}
            </Grid>
          }
          interactiveView={
            <Grid columns={{ base: 1, sm: 2, md: 3 }} gap="sm">
              <GridItem
                colSpan={2}
                className="rounded-[var(--ts-radius-control)] border border-accent bg-accent-soft p-3 text-xs font-medium text-accent-ink"
              >
                GridItem colSpan=&#123;2&#125;
              </GridItem>
              <GridItem className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface p-3 text-xs">
                1 col
              </GridItem>
              <GridItem
                colSpan="full"
                className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface p-3 text-xs"
              >
                GridItem colSpan=&quot;full&quot;
              </GridItem>
            </Grid>
          }
          tsCode={`import { Grid, GridItem } from '@tessera-ui/components';\n\n<Grid columns={{ base: 1, md: 3 }} gap="md">...</Grid>`}
        />
      )}

      {matchesFilter(filterQuery, 'Flex', 'Spacer justify align wrap') && (
        <ComponentDocCard
          id="flex"
          name="Flex"
          category="Layout"
          description="Multi-axis flexbox primitive paired with an expanding Spacer separator."
          surfaceVariant={surfaceVariant}
          defaultView={
            <Flex
              align="center"
              gap="sm"
              className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface p-3"
            >
              <Text size="sm" weight="medium">
                Left Label
              </Text>
              <Spacer />
              <Badge tone="info">Right Action</Badge>
            </Flex>
          }
          interactiveView={
            <Flex
              align="center"
              justify="between"
              wrap="wrap"
              gap="sm"
              className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface p-3"
            >
              <Text size="sm">Header Region</Text>
              <Spacer />
              <div className="flex gap-2">
                <Button size="sm" variant="ghost">
                  Cancel
                </Button>
                <Button size="sm" variant="solid">
                  Save
                </Button>
              </div>
            </Flex>
          }
          tsCode={`import { Flex, Spacer } from '@tessera-ui/components';`}
        />
      )}

      {matchesFilter(filterQuery, 'AspectRatio', 'media frame ratio 16:9 4:3 1:1') && (
        <ComponentDocCard
          id="aspect-ratio"
          name="AspectRatio"
          category="Layout"
          description="Maintains consistent media proportions across responsive container widths."
          surfaceVariant={surfaceVariant}
          defaultView={
            <div className="max-w-56">
              <AspectRatio
                ratio={16 / 9}
                className="overflow-hidden rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface"
              >
                <div className="flex h-full w-full items-center justify-center text-xs text-ink-secondary">
                  16 : 9 Media Frame
                </div>
              </AspectRatio>
            </div>
          }
          interactiveView={
            <Stack gap="sm">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: '16:9', val: 16 / 9 },
                  { label: '4:3', val: 4 / 3 },
                  { label: '1:1', val: 1 },
                ].map((opt) => (
                  <Button
                    key={opt.label}
                    size="sm"
                    variant={Math.abs(ratio - opt.val) < 0.01 ? 'solid' : 'outline'}
                    onClick={() => setRatio(opt.val)}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
              <div className="max-w-56">
                <AspectRatio
                  ratio={ratio}
                  className="overflow-hidden rounded-[var(--ts-radius-control)] border border-border-default bg-surface"
                >
                  <div
                    className="flex h-full w-full items-center justify-center text-xs font-medium text-ink-primary"
                    style={{
                      background:
                        'radial-gradient(circle at 25% 25%, color-mix(in oklch, var(--ts-accent-solid) 20%, transparent), transparent 65%)',
                    }}
                  >
                    Ratio {ratio.toFixed(2)}
                  </div>
                </AspectRatio>
              </div>
            </Stack>
          }
          tsCode={`import { AspectRatio } from '@tessera-ui/components';\n\n<AspectRatio ratio={16 / 9}>...</AspectRatio>`}
        />
      )}

      {matchesFilter(filterQuery, 'ResizablePanels', 'split pane drag handle keyboard resize') && (
        <ComponentDocCard
          id="resizable-panels"
          name="ResizablePanels"
          category="Layout"
          description="Pointer-draggable and keyboard-accessible split panes enforcing min/max constraints."
          surfaceVariant={surfaceVariant}
          defaultView={
            <ResizablePanelGroup className="h-28">
              <ResizablePanel defaultSize={40} className="p-3">
                <Text size="sm">Sidebar</Text>
              </ResizablePanel>
              <ResizableHandle />
              <ResizablePanel defaultSize={60} className="p-3">
                <Text size="sm">Editor</Text>
              </ResizablePanel>
            </ResizablePanelGroup>
          }
          interactiveView={
            <Stack gap="sm">
              <ResizablePanelGroup
                defaultSizes={[38, 62]}
                onSizesChange={setPanelSizes}
                className="h-32"
              >
                <ResizablePanel minSize={20} maxSize={75} className="p-3">
                  <Text role="label" size="sm">
                    Left Pane
                  </Text>
                  <div>
                    <Numeric size="sm">{Math.round(panelSizes[0] ?? 38)}%</Numeric>
                  </div>
                </ResizablePanel>
                <ResizableHandle />
                <ResizablePanel minSize={25} className="p-3">
                  <Text role="label" size="sm">
                    Right Pane
                  </Text>
                  <div>
                    <Numeric size="sm">{Math.round(panelSizes[1] ?? 62)}%</Numeric>
                  </div>
                </ResizablePanel>
              </ResizablePanelGroup>
              <Text role="caption">Drag handle or focus separator and use Left/Right arrows.</Text>
            </Stack>
          }
          tsCode={`import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@tessera-ui/components';`}
        />
      )}

      {matchesFilter(filterQuery, 'ScrollArea', 'overflow scrollbars region keyboard') && (
        <ComponentDocCard
          id="scroll-area"
          name="ScrollArea"
          category="Layout"
          description="Keyboard-focusable scroll container supporting vertical, horizontal, and dual-axis scrolling."
          surfaceVariant={surfaceVariant}
          defaultView={
            <ScrollArea
              maxHeight={130}
              aria-label="Default token list"
              className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-surface p-3"
            >
              <Stack gap="xs">
                {Array.from({ length: 8 }, (_, idx) => (
                  <div
                    key={idx}
                    className="border-b border-border-subtle pb-1.5 text-xs last:border-b-0"
                  >
                    --ts-neutral-step-{idx + 1}
                  </div>
                ))}
              </Stack>
            </ScrollArea>
          }
          interactiveView={
            <ScrollArea
              orientation="vertical"
              scrollbars="always"
              maxHeight={148}
              aria-label="Interactive component token registry"
              className="rounded-[var(--ts-radius-control)] border border-border-default bg-surface p-3"
            >
              <Stack gap="xs">
                {[
                  '--ts-bg-canvas',
                  '--ts-bg-surface',
                  '--ts-bg-elevated',
                  '--ts-text-primary',
                  '--ts-text-secondary',
                  '--ts-accent-solid',
                  '--ts-border-subtle',
                  '--ts-radius-control',
                  '--ts-shadow-elevated',
                ].map((token) => (
                  <div key={token} className="flex items-center justify-between py-1 text-xs">
                    <span className="font-mono text-ink-primary">{token}</span>
                    <span className="text-ink-muted">semantic</span>
                  </div>
                ))}
              </Stack>
            </ScrollArea>
          }
          tsCode={`import { ScrollArea } from '@tessera-ui/components';\n\n<ScrollArea maxHeight={240}>...</ScrollArea>`}
        />
      )}

      {matchesFilter(filterQuery, 'Collapsible', 'disclosure toggle expand collapse') && (
        <ComponentDocCard
          id="collapsible"
          name="Collapsible"
          category="Layout"
          description="Controlled or uncontrolled disclosure section with compositor-friendly height reveal."
          motionPreset="accordionExpand"
          surfaceVariant={surfaceVariant}
          defaultView={
            <Collapsible>
              <CollapsibleTrigger>Release Notes (v0.1.0)</CollapsibleTrigger>
              <CollapsibleContent>
                Added 55 core UI components, React Hook Form + Zod adapters, and full axe
                verification.
              </CollapsibleContent>
            </Collapsible>
          }
          interactiveView={
            <Stack gap="sm">
              <Collapsible open={collapsibleOpen} onOpenChange={setCollapsibleOpen}>
                <CollapsibleTrigger>Advanced Token Config</CollapsibleTrigger>
                <CollapsibleContent>
                  <Text size="sm" tone="secondary">
                    Controlled disclosure state:{' '}
                    <strong>{collapsibleOpen ? 'open' : 'closed'}</strong>
                  </Text>
                </CollapsibleContent>
              </Collapsible>
            </Stack>
          }
          tsCode={`import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@tessera-ui/components';`}
        />
      )}

      {matchesFilter(filterQuery, 'Accordion', 'faq disclosure bordered separated flush') && (
        <ComponentDocCard
          id="accordion"
          name="Accordion"
          category="Layout"
          description="Keyboard-navigable disclosure list in bordered, separated, and flush styles."
          motionPreset="accordionExpand"
          surfaceVariant={surfaceVariant}
          defaultView={
            <Accordion defaultValue="item-1">
              <AccordionItem value="item-1">
                <AccordionHeader>
                  <AccordionTrigger>What is Tessera UI?</AccordionTrigger>
                </AccordionHeader>
                <AccordionContent>
                  An accessible, OKLCH-tokenized React component library built with motion
                  primitives.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionHeader>
                  <AccordionTrigger>Zero hardcoded colors?</AccordionTrigger>
                </AccordionHeader>
                <AccordionContent>
                  All components consume CSS variables resolved dynamically from ThemeScope.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          }
          variantsView={
            <Accordion variant="separated" defaultValue="sep-1">
              <AccordionItem value="sep-1">
                <AccordionHeader>
                  <AccordionTrigger>Separated Card Treatment</AccordionTrigger>
                </AccordionHeader>
                <AccordionContent>Spaced individual bordered items.</AccordionContent>
              </AccordionItem>
              <AccordionItem value="sep-2">
                <AccordionHeader>
                  <AccordionTrigger>Second Separated Item</AccordionTrigger>
                </AccordionHeader>
                <AccordionContent>Maintains consistent vertical rhythm.</AccordionContent>
              </AccordionItem>
            </Accordion>
          }
          interactiveView={
            <Accordion
              value={accordionValue}
              onValueChange={(val) => setAccordionValue(String(val))}
            >
              <AccordionItem value="tokens">
                <AccordionHeader>
                  <AccordionTrigger>Token Architecture</AccordionTrigger>
                </AccordionHeader>
                <AccordionContent>
                  Primitive OKLCH ramps map into light and dark semantic surface roles.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="a11y">
                <AccordionHeader>
                  <AccordionTrigger>Accessibility Standards</AccordionTrigger>
                </AccordionHeader>
                <AccordionContent>
                  Every component pairs roving keyboard handlers with vitest-axe assertions.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          }
          tsCode={`import { Accordion, AccordionItem, AccordionHeader, AccordionTrigger, AccordionContent } from '@tessera-ui/components';`}
        />
      )}
    </div>
  );
}
