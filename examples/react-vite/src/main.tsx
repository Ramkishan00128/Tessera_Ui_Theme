import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@tessera-ui/themes/all.css';
import '@tessera-ui/components/styles.css';
import '@tessera-ui/motion/springs.css';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Stack,
} from '@tessera-ui/components';
import { TesseraProvider } from '@tessera-ui/core';
import { ArrowRightIcon, SparkIcon } from '@tessera-ui/icons';

function ExampleApp() {
  const [count, setCount] = useState(0);

  return (
    <TesseraProvider theme="minimal">
      <main style={{ maxWidth: 520, margin: '4rem auto', padding: '0 1.5rem' }}>
        <Card>
          <CardHeader>
            <Stack direction="horizontal" gap="sm">
              <Badge tone="accent">
                <SparkIcon size={12} /> React + Vite
              </Badge>
              <Badge>Standalone CSS</Badge>
            </Stack>
            <CardTitle style={{ marginTop: '0.5rem' }}>Consumer Smoke Example</CardTitle>
            <CardDescription>
              Verifies compiled @tessera-ui/* ESM exports and standalone CSS without Tailwind.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p style={{ margin: 0, color: 'var(--ts-ink-secondary)' }}>
              Counter value: <strong>{count}</strong>
            </p>
          </CardContent>
          <CardFooter>
            <Button variant="solid" onClick={() => setCount((c) => c + 1)}>
              Increment <ArrowRightIcon size={14} />
            </Button>
            <Button variant="outline" onClick={() => setCount(0)}>
              Reset
            </Button>
          </CardFooter>
        </Card>
      </main>
    </TesseraProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ExampleApp />
  </StrictMode>,
);
