import { useState, type ReactNode } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Code,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
} from '@tessera-ui/components';
import { CheckIcon, CopyIcon } from '@tessera-ui/icons';

export interface ComponentDocCardProps {
  id: string;
  name: string;
  category: string;
  description: string;
  motionPreset?: string;
  surfaceVariant: 'default' | 'glass';
  defaultView: ReactNode;
  variantsView?: ReactNode;
  interactiveView?: ReactNode;
  tsCode: string;
}

export function ComponentDocCard({
  id,
  name,
  category,
  description,
  motionPreset,
  surfaceVariant,
  defaultView,
  variantsView,
  interactiveView,
  tsCode,
}: ComponentDocCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(tsCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    }
  };

  return (
    <Card id={`comp-${id}`} surface={surfaceVariant}>
      <CardHeader>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2.5">
            <CardTitle>{name}</CardTitle>
            <Text role="caption" className="uppercase tracking-wider">
              {category}
            </Text>
          </div>
          {motionPreset && (
            <Text role="caption">
              Motion: <Code>{motionPreset}</Code>
            </Text>
          )}
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <Tabs defaultValue="interactive">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <TabsList indicatorVariant="underline">
              {interactiveView && <TabsTrigger value="interactive">Interactive</TabsTrigger>}
              <TabsTrigger value="default">Default</TabsTrigger>
              {variantsView && <TabsTrigger value="variants">Variants</TabsTrigger>}
              <TabsTrigger value="typescript">TypeScript</TabsTrigger>
            </TabsList>

            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1.5 rounded-[var(--ts-radius-control)] border border-border-subtle px-2.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:border-border-strong hover:text-ink-primary"
            >
              {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
              <span>{copied ? 'Copied' : 'Copy TSX'}</span>
            </button>
          </div>

          {interactiveView && (
            <TabsContent value="interactive">
              <div className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-canvas p-4">
                {interactiveView}
              </div>
            </TabsContent>
          )}

          <TabsContent value="default">
            <div className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-canvas p-4">
              {defaultView}
            </div>
          </TabsContent>

          {variantsView && (
            <TabsContent value="variants">
              <div className="rounded-[var(--ts-radius-control)] border border-border-subtle bg-canvas p-4">
                {variantsView}
              </div>
            </TabsContent>
          )}

          <TabsContent value="typescript">
            <Code block>{tsCode}</Code>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
