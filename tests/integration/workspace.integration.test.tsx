import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Heading,
  Numeric,
  Stack,
} from '@tessera-ui/components';
import { TesseraProvider, ThemeScope } from '@tessera-ui/core';
import { TesseraMotionProvider } from '@tessera-ui/motion';
import {
  RegistryItemSchema,
  createRegistryFile,
  resolveRegistryGraph,
  type RegistryItem,
} from '@tessera-ui/registry';
import {
  THEME_PRESETS,
  applyThemeToDocument,
  createBrandTheme,
  exportThemeJson,
  importThemeJson,
} from '@tessera-ui/themes';
import { TesseraConfigSchema, transformComponentSource } from '@tessera-ui/cli';

describe('Monorepo Cross-Package Integration', () => {
  it('renders themed components and typography inside TesseraProvider + TesseraMotionProvider', () => {
    applyThemeToDocument('editorial', 'light');
    render(
      <TesseraProvider theme="editorial" density="compact">
        <TesseraMotionProvider reducedMotion="user">
          <Stack>
            <Card>
              <CardHeader>
                <Heading level={2}>Editorial Integration</Heading>
                <CardTitle>Integration Smoke</CardTitle>
                <Badge tone="accent">{THEME_PRESETS.editorial.label}</Badge>
              </CardHeader>
              <CardContent>
                <Numeric size="lg">14.28:1</Numeric>
                <Button variant="solid">Confirm</Button>
              </CardContent>
            </Card>
          </Stack>
        </TesseraMotionProvider>
      </TesseraProvider>,
    );

    expect(document.documentElement).toHaveAttribute('data-theme', 'editorial');
    expect(screen.getByText('Integration Smoke')).toBeInTheDocument();
    expect(screen.getByText('14.28:1')).toHaveClass('ts-text--numeric');
    const btn = screen.getByRole('button', { name: 'Confirm' });
    fireEvent.click(btn);
    expect(btn).toHaveAttribute('data-motion-preset', 'tactilePress');
  });

  it('supports nested ThemeScope overrides and custom brand JSON export/import round-trips', () => {
    const customBrand = createBrandTheme({
      id: 'aurora-brand',
      label: 'Aurora Brand',
      hue: 162,
      chroma: 0.19,
      neutral: 'obsidian',
      base: 'glass',
    });
    const roundTripped = importThemeJson(exportThemeJson(customBrand));
    expect(roundTripped.id).toBe('aurora-brand');

    const { container } = render(
      <TesseraProvider theme="minimal" colorScheme="light" density="comfortable">
        <div data-testid="outer-region">Outer Minimal</div>
        <ThemeScope
          theme={roundTripped.id}
          colorScheme="dark"
          tokens={{ '--ts-accent-solid': roundTripped.darkOverrides['accent-solid'] ?? '' }}
          data-testid="inner-scope"
        >
          <Button variant="solid">Scoped Button</Button>
        </ThemeScope>
      </TesseraProvider>,
    );

    const outerScope = container.querySelector('[data-theme="minimal"]');
    const innerScope = screen.getByTestId('inner-scope');
    expect(outerScope).toHaveAttribute('data-color-scheme', 'light');
    expect(innerScope).toHaveAttribute('data-theme', 'aurora-brand');
    expect(innerScope).toHaveAttribute('data-color-scheme', 'dark');
    expect(innerScope).toHaveClass('dark');
    expect(innerScope.getAttribute('style')).toContain('--ts-accent-solid');
  });

  it('connects registry DAG resolution with CLI source transformation', () => {
    const buttonCode = `import { Slot } from '@tessera-ui/primitives';\nexport const Button = () => <Slot data-motion-preset="tactilePress" />;`;
    const item: RegistryItem = RegistryItemSchema.parse({
      name: 'button',
      version: '0.1.0',
      category: 'actions',
      files: [createRegistryFile('Button.tsx', 'ui/Button.tsx', buttonCode)],
    });

    const resolved = resolveRegistryGraph(['button'], new Map([['button', item]]));
    const config = TesseraConfigSchema.parse({
      distributionMode: 'copy-source',
      motionMode: 'none',
      aliases: {
        components: '@/components/ui',
        primitives: '@/components/primitives',
        utils: '@/lib/utils',
      },
    });

    const transformed = transformComponentSource(resolved[0]!.files[0]!.content, config);
    expect(transformed).toContain("from '@/components/primitives'");
    expect(transformed).not.toContain('data-motion-preset');
  });
});
