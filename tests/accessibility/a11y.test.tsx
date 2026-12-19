import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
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
  Text,
} from '@tessera-ui/components';
import { TesseraProvider } from '@tessera-ui/core';
import { SearchIcon } from '@tessera-ui/icons';
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
  Checkbox,
  CheckboxIndicator,
  Combobox,
  ComboboxAnchor,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxPortal,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  DismissableLayer,
  FocusScope,
  RadioGroup,
  RadioGroupItem,
  Switch,
  SwitchThumb,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  VisuallyHidden,
} from '@tessera-ui/primitives';
import { applyThemeToDocument, resolveSemanticTokens } from '@tessera-ui/themes';
import { validateContrastPairs } from '@tessera-ui/tokens';

describe('Workspace Accessibility Gates', () => {
  it('passes axe-core checks on composed component and typography layout in high-contrast mode', async () => {
    applyThemeToDocument('high-contrast', 'dark');
    const { container } = render(
      <TesseraProvider theme="high-contrast" colorScheme="dark">
        <main>
          <Stack>
            <Heading level={1} display size="xl">
              High Contrast Accessibility Check
            </Heading>
            <Card surface="glass">
              <CardHeader>
                <CardTitle as="h2">Accessible Workspace</CardTitle>
                <Badge tone="success">WCAG AA</Badge>
              </CardHeader>
              <CardContent>
                <Text role="body">Readable body copy with tabular metric:</Text>
                <Numeric>21.00:1</Numeric>
                <Button variant="solid">
                  <SearchIcon />
                  <span>Search Components</span>
                </Button>
                <Button variant="outline" aria-label="Close panel">
                  <VisuallyHidden>Close panel</VisuallyHidden>
                  <span aria-hidden="true">×</span>
                </Button>
              </CardContent>
            </Card>
          </Stack>
        </main>
      </TesseraProvider>,
    );

    expect(document.documentElement).toHaveAttribute('data-theme', 'high-contrast');
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe-core and screen-reader semantic checks across all interactive primitives', async () => {
    const { container } = render(
      <main>
        <Heading level={1}>Interactive Primitives Audit</Heading>

        <Tabs defaultValue="tab-1">
          <TabsList aria-label="Settings sections">
            <TabsTrigger value="tab-1">General</TabsTrigger>
            <TabsTrigger value="tab-2">Security</TabsTrigger>
          </TabsList>
          <TabsContent value="tab-1">General configuration</TabsContent>
          <TabsContent value="tab-2">Security configuration</TabsContent>
        </Tabs>

        <Accordion type="single" defaultValue="acc-1">
          <AccordionItem value="acc-1">
            <AccordionHeader as="h2">
              <AccordionTrigger>Access Policy</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent>Role-based access control enabled.</AccordionContent>
          </AccordionItem>
        </Accordion>

        <Checkbox defaultChecked="indeterminate" aria-label="Select all records">
          <CheckboxIndicator>mixed</CheckboxIndicator>
        </Checkbox>

        <RadioGroup defaultValue="daily" aria-label="Backup cadence">
          <RadioGroupItem value="daily">Daily</RadioGroupItem>
          <RadioGroupItem value="weekly">Weekly</RadioGroupItem>
        </RadioGroup>

        <Switch defaultChecked aria-label="Enable notifications">
          <SwitchThumb />
        </Switch>

        <Combobox defaultOpen>
          <ComboboxAnchor>
            <ComboboxInput aria-label="Choose workspace region" />
          </ComboboxAnchor>
          <ComboboxPortal>
            <ComboboxContent aria-label="Regions">
              <ComboboxItem value="us-east">US East</ComboboxItem>
              <ComboboxItem value="eu-west">EU West</ComboboxItem>
            </ComboboxContent>
          </ComboboxPortal>
        </Combobox>

        <Dialog defaultOpen>
          <DialogTrigger>Open Settings</DialogTrigger>
          <DialogPortal>
            <DialogContent>
              <DialogTitle>Dialog Audit</DialogTitle>
              <DialogDescription>Dialog semantic description.</DialogDescription>
            </DialogContent>
          </DialogPortal>
        </Dialog>
      </main>,
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    const dialog = screen.getByRole('dialog', { name: 'Dialog Audit' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('checkbox', { name: 'Select all records' })).toHaveAttribute(
      'aria-checked',
      'mixed',
    );
    expect(screen.getByRole('switch', { name: 'Enable notifications' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getByRole('combobox', { name: 'Choose workspace region' })).toHaveAttribute(
      'aria-autocomplete',
      'list',
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('guarantees >= 10:1 primary contrast in high-contrast light and dark modes', () => {
    for (const scheme of ['light', 'dark'] as const) {
      const audits = validateContrastPairs(resolveSemanticTokens('high-contrast', scheme));
      const primary = audits.find((a) => a.pair === 'ink-primary on bg-canvas');
      expect(primary?.ratio ?? 0).toBeGreaterThanOrEqual(10);
      expect(audits.every((a) => a.passes)).toBe(true);
    }
  });

  it('enforces FocusScope reverse Shift+Tab wrapping and Escape layer isolation', () => {
    const onDismiss = vi.fn();
    render(
      <DismissableLayer onDismiss={onDismiss}>
        <FocusScope>
          <button type="button">Alpha</button>
          <button type="button">Beta</button>
        </FocusScope>
      </DismissableLayer>,
    );

    const alpha = screen.getByRole('button', { name: 'Alpha' });
    const beta = screen.getByRole('button', { name: 'Beta' });
    expect(document.activeElement).toBe(alpha);

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(beta);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
