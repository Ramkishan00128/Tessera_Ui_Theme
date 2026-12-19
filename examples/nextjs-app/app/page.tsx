import { Badge } from '@tessera-ui/components/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@tessera-ui/components/card';
import { Stack } from '@tessera-ui/components/layout';
import { ClientActions } from './client-actions';

export default function HomePage() {
  return (
    <main style={{ maxWidth: 640, margin: '3rem auto', padding: '0 1.5rem' }}>
      <Stack gap="lg">
        <Card>
          <CardHeader>
            <Badge tone="accent">RSC Server Component</Badge>
            <CardTitle style={{ marginTop: '0.5rem' }}>Next.js App Router Integration</CardTitle>
            <CardDescription>
              Card, Badge, and Stack execute purely on the server; Button operates as an isolated
              client leaf.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ClientActions />
          </CardContent>
        </Card>
      </Stack>
    </main>
  );
}
