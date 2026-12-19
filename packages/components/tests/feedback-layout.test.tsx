import { fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { ThemeScope } from '@tessera-ui/core';
import { TesseraMotionProvider } from '@tessera-ui/motion';
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertTitle,
  AspectRatio,
  Box,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Container,
  EmptyState,
  ErrorState,
  Flex,
  Grid,
  GridItem,
  HStack,
  LoadingState,
  Notification,
  NotificationCenter,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollArea,
  Spacer,
  Stack,
  ToastProvider,
  VStack,
  useToast,
} from '../src/index.ts';

function ToastTester() {
  const { toast } = useToast();
  return (
    <button
      type="button"
      onClick={() =>
        toast({
          tone: 'success',
          title: 'Changes saved',
          description: 'Published to edge.',
          action: { label: 'Undo', onClick: () => {} },
        })
      }
    >
      Dispatch Toast
    </button>
  );
}

describe('Phase 5 — Feedback (10) & Layout (9) Components', () => {
  it('enforces AlertDialog explicit confirmation without outside dismissal', () => {
    render(
      <AlertDialog>
        <AlertDialogTrigger>Delete</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete item?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction>Confirm</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    const dialog = screen.getByRole('alertdialog', { name: 'Delete item?' });
    expect(dialog).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('renders Toast queue, NotificationCenter, dismissible Alert, EmptyState, LoadingState, and ErrorState', () => {
    const onRetry = vi.fn();
    const onDismissAlert = vi.fn();
    const onMarkAllRead = vi.fn();

    render(
      <ToastProvider>
        <div>
          <ToastTester />
          <Alert tone="warning" dismissible onDismiss={onDismissAlert}>
            <AlertTitle>Pending Update</AlertTitle>
            <AlertDescription>Reload to activate.</AlertDescription>
          </Alert>
          <NotificationCenter onMarkAllRead={onMarkAllRead}>
            <Notification title="Deploy finished" timestamp="1m" unread />
          </NotificationCenter>
          <EmptyState title="Nothing queued" action={<button type="button">Add</button>} />
          <LoadingState title="Loading graph" progress={40} />
          <ErrorState
            code="E_500"
            title="Request failed"
            details="Trace: line 42"
            onRetry={onRetry}
          />
        </div>
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Dispatch Toast' }));
    expect(screen.getByText('Changes saved')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss alert' }));
    expect(onDismissAlert).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Mark all read' }));
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Show technical details' }));
    expect(screen.getByText('Trace: line 42')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('supports Layout Container sizes, responsive Grid vars, ResizablePanelGroup keyboard resize, Collapsible, and Accordion', () => {
    const onSizesChange = vi.fn();
    const { container } = render(
      <TesseraMotionProvider reducedMotion="always">
        <Container size="lg" data-testid="layout-container">
          <HStack gap="sm">
            <Box>A</Box>
            <VStack gap="xs">
              <Stack>B</Stack>
            </VStack>
          </HStack>
          <Grid columns={{ base: 1, sm: 2, lg: 4 }} gap="md" data-testid="resp-grid">
            <GridItem colSpan={2}>Span</GridItem>
          </Grid>
          <Flex align="center">
            <span>Start</span>
            <Spacer />
            <span>End</span>
          </Flex>
          <AspectRatio ratio={16 / 9} data-testid="ratio-box">
            <span>Frame</span>
          </AspectRatio>
          <ResizablePanelGroup defaultSizes={[40, 60]} onSizesChange={onSizesChange}>
            <ResizablePanel minSize={20}>Left</ResizablePanel>
            <ResizableHandle />
            <ResizablePanel minSize={20}>Right</ResizablePanel>
          </ResizablePanelGroup>
          <ScrollArea maxHeight={120}>Scrollable body</ScrollArea>
          <Collapsible>
            <CollapsibleTrigger>Toggle Details</CollapsibleTrigger>
            <CollapsibleContent>Hidden Details</CollapsibleContent>
          </Collapsible>
          <Accordion defaultValue="q1">
            <AccordionItem value="q1">
              <AccordionHeader>
                <AccordionTrigger>Question 1</AccordionTrigger>
              </AccordionHeader>
              <AccordionContent>Answer 1</AccordionContent>
            </AccordionItem>
          </Accordion>
        </Container>
      </TesseraMotionProvider>,
    );

    expect(screen.getByTestId('layout-container')).toHaveClass('ts-container--lg');
    const grid = screen.getByTestId('resp-grid');
    expect(grid.style.getPropertyValue('--ts-grid-cols-base')).toBe('1');
    expect(grid.style.getPropertyValue('--ts-grid-cols-lg')).toBe('4');

    const handle = screen.getByRole('separator', { name: 'Resize panels' });
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(onSizesChange).toHaveBeenCalledWith([44, 56]);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle Details' }));
    expect(screen.getByText('Hidden Details').closest('[data-state]')).toHaveAttribute(
      'data-state',
      'open',
    );
    expect(container.querySelector('.ts-accordion-content')).toHaveAttribute(
      'data-motion-reduced',
      'true',
    );
  });

  it('passes vitest-axe in dark ThemeScope and renders cleanly under SSR renderToString', async () => {
    const { container } = render(
      <ThemeScope theme="minimal" colorScheme="dark">
        <ToastProvider>
          <main>
            <Container size="xl">
              <Grid columns={2} gap="md">
                <Alert tone="info">
                  <AlertTitle>Dark Mode Alert</AlertTitle>
                  <AlertDescription>Contrast verified.</AlertDescription>
                </Alert>
                <EmptyState title="No records" description="Create a new record." />
              </Grid>
              <Accordion defaultValue="a1">
                <AccordionItem value="a1">
                  <AccordionHeader as="h2">
                    <AccordionTrigger>Dark Accordion</AccordionTrigger>
                  </AccordionHeader>
                  <AccordionContent>Accessible body</AccordionContent>
                </AccordionItem>
              </Accordion>
            </Container>
          </main>
        </ToastProvider>
      </ThemeScope>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();

    const ssrHtml = renderToString(
      <Container>
        <Alert tone="success">
          <AlertTitle>SSR OK</AlertTitle>
        </Alert>
        <Accordion defaultValue="s1">
          <AccordionItem value="s1">
            <AccordionHeader>
              <AccordionTrigger>SSR Trigger</AccordionTrigger>
            </AccordionHeader>
            <AccordionContent>SSR Content</AccordionContent>
          </AccordionItem>
        </Accordion>
      </Container>,
    );
    expect(ssrHtml).toContain('SSR OK');
    expect(ssrHtml).toContain('SSR Content');
  });
});
