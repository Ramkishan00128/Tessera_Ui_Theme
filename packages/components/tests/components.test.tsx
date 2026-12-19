import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { TesseraMotionProvider } from '@tessera-ui/motion';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardExpandableContent,
  CardHeader,
  CardTitle,
  Code,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Heading,
  MobileNav,
  MorphingMenu,
  Numeric,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Stack,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../src/index.ts';

describe('@tessera-ui/components', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('renders accessible Button with variants and asChild support', async () => {
    const onClick = vi.fn();
    const { container } = render(
      <Stack>
        <Button variant="solid" size="md" onClick={onClick}>
          Save Changes
        </Button>
        <Button variant="outline" asChild>
          <a href="/docs">Read Docs</a>
        </Button>
      </Stack>,
    );

    const btn = screen.getByRole('button', { name: 'Save Changes' });
    expect(btn).toHaveClass('ts-button', 'ts-button--solid', 'ts-button--md');
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    const link = screen.getByRole('link', { name: 'Read Docs' });
    expect(link).toHaveClass('ts-button', 'ts-button--outline');

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('marks loading Button aria-busy and disabled', () => {
    render(<Button loading>Submitting</Button>);
    const btn = screen.getByRole('button', { name: 'Submitting' });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
  });

  it('supports Button magnetic hover, ripple cleanup, surface effects, and feedback transitions', () => {
    vi.useFakeTimers();
    const { rerender, unmount } = render(
      <Button
        magnetic
        ripple
        effect="shimmer"
        feedback="idle"
        leadingIcon={<span>L</span>}
        trailingIcon={<span>R</span>}
      >
        Deploy
      </Button>,
    );

    const btn = screen.getByRole('button', { name: 'Deploy' });
    expect(btn).toHaveClass('ts-button--magnetic', 'ts-button--shimmer');

    // Rapid repeated clicks cap ripple DOM nodes and clean up timers cleanly
    for (let i = 0; i < 20; i += 1) {
      fireEvent.click(btn, { clientX: 20 + i, clientY: 12 });
    }
    expect(btn.querySelectorAll('.ts-button-ripple').length).toBeLessThanOrEqual(4);

    fireEvent.pointerMove(btn, { clientX: 40, clientY: 16 });
    fireEvent.pointerLeave(btn);
    expect(btn.style.getPropertyValue('--ts-mag-x')).toBe('0px');

    rerender(
      <Button feedback="success" effect="borderTrace">
        Deployed
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Deployed' })).toHaveAttribute(
      'data-feedback',
      'success',
    );
    expect(screen.getByRole('button', { name: 'Deployed' })).toHaveClass(
      'ts-button--feedback-success',
      'ts-button--border-trace',
    );

    rerender(<Button feedback="error">Failed</Button>);
    expect(screen.getByRole('button', { name: 'Failed' })).toHaveAttribute(
      'data-feedback',
      'error',
    );

    unmount();
    vi.runAllTimers();
  });

  it('disables Button motion when disableMotion or TesseraMotionProvider enabled={false} is set', () => {
    render(
      <TesseraMotionProvider enabled={false}>
        <Button magnetic ripple effect="gradient">
          Static Action
        </Button>
      </TesseraMotionProvider>,
    );

    const btn = screen.getByRole('button', { name: 'Static Action' });
    expect(btn).not.toHaveAttribute('data-motion-preset');
    expect(btn).not.toHaveClass('ts-button--magnetic', 'ts-button--gradient');
  });

  it('renders Card surfaces and Badge semantic tones cleanly', async () => {
    const { container } = render(
      <Card surface="glass">
        <CardHeader>
          <CardTitle>Architecture</CardTitle>
          <Badge tone="accent">v0.1.0</Badge>
          <Badge tone="success">WCAG AA</Badge>
          <Badge tone="warning">Preview</Badge>
          <Badge tone="info">OKLCH</Badge>
        </CardHeader>
        <CardContent>Composable tokens and primitives.</CardContent>
      </Card>,
    );

    expect(screen.getByText('Architecture')).toBeInTheDocument();
    expect(screen.getByText('v0.1.0')).toHaveClass('ts-badge--accent');
    expect(screen.getByText('WCAG AA')).toHaveClass('ts-badge--success');
    expect(container.querySelector('.ts-card--glass')).toBeInTheDocument();
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('supports Card 3D tilt, spotlight, borderGlow, stagger, and expandable content', () => {
    const { container, rerender } = render(
      <Card tilt hoverElevation spotlight borderGlow stagger data-testid="fx-card">
        <CardHeader>
          <CardTitle>Interactive Card</CardTitle>
        </CardHeader>
        <CardContent>Body</CardContent>
        <CardExpandableContent expanded={false} data-testid="expandable">
          Hidden Details
        </CardExpandableContent>
      </Card>,
    );

    const card = screen.getByTestId('fx-card');
    expect(card).toHaveAttribute('data-motion-tilt', 'true');
    expect(card).toHaveAttribute('data-motion-spotlight', 'true');
    expect(card).toHaveAttribute('data-motion-border-glow', 'true');
    expect(container.querySelectorAll('.ts-card-stagger-slot')).toHaveLength(3);

    fireEvent.pointerMove(card, { clientX: 80, clientY: 60 });
    fireEvent.pointerLeave(card);
    expect(card.style.getPropertyValue('--ts-pointer-active')).toBe('0');
    expect(card.style.getPropertyValue('--ts-tilt-x')).toBe('0deg');

    expect(screen.getByTestId('expandable')).toHaveAttribute('aria-hidden', 'true');

    rerender(
      <Card>
        <CardExpandableContent expanded data-testid="expandable">
          Visible Details
        </CardExpandableContent>
      </Card>,
    );
    expect(screen.getByTestId('expandable')).toHaveAttribute('aria-hidden', 'false');
    expect(screen.getByTestId('expandable')).toHaveAttribute('data-state', 'open');
  });

  it('renders full typography scale including Display, Heading, Code, and Numeric tabular-nums', async () => {
    const { container } = render(
      <main>
        <Heading level={1} display size="2xl">
          Design Identity
        </Heading>
        <Heading level={2}>Semantic Hierarchy</Heading>
        <Text role="body" tone="secondary">
          Consistent scale across components.
        </Text>
        <Text role="label" size="sm">
          Brand Hue
        </Text>
        <Text role="caption">Derived in OKLCH</Text>
        <Code>--ts-accent-solid</Code>
        <Numeric size="lg">14.28:1</Numeric>
      </main>,
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveClass(
      'ts-text--display',
      'ts-text--display-2xl',
    );
    expect(screen.getByRole('heading', { level: 2 })).toHaveClass('ts-text--heading');
    expect(screen.getByText('--ts-accent-solid')).toHaveClass('ts-text--code');
    expect(screen.getByText('14.28:1')).toHaveClass('ts-text--numeric', 'ts-text--numeric-lg');

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('integrates motion into Tabs, MorphingMenu, DropdownMenu, and MobileNav', async () => {
    const onMorphSelect = vi.fn();
    const onMenuSelect = vi.fn();

    const { container } = render(
      <div>
        <Tabs defaultValue="first">
          <TabsList indicatorVariant="underline">
            <TabsTrigger value="first">First</TabsTrigger>
            <TabsTrigger value="second">Second</TabsTrigger>
          </TabsList>
          <TabsContent value="first">Panel One</TabsContent>
          <TabsContent value="second">Panel Two</TabsContent>
        </Tabs>

        <MorphingMenu
          items={[
            { id: 'tokens', label: 'Tokens', description: 'Semantic palette tokens' },
            { id: 'motion', label: 'Motion', description: 'Physics presets' },
          ]}
          activeId="tokens"
          onSelect={onMorphSelect}
        />

        <DropdownMenu>
          <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={onMenuSelect}>Duplicate</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <MobileNav
          items={[
            { id: 'home', label: 'Home' },
            { id: 'catalog', label: 'Catalog' },
          ]}
          activeId="home"
        />
      </div>,
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Second' }));
    expect(screen.getByText('Panel Two')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Motion' }));
    expect(onMorphSelect).toHaveBeenCalledWith('motion');

    fireEvent.click(screen.getByRole('button', { name: 'Actions' }));
    expect(screen.getByRole('menuitem', { name: 'Duplicate' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Duplicate' }));
    expect(onMenuSelect).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    expect(screen.getByRole('dialog', { name: 'Navigation' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close navigation menu' }));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('integrates motion presets into Dialog, Drawer, Popover, and Tooltip overlays', async () => {
    const { container } = render(
      <TooltipProvider>
        <div>
          <Dialog>
            <DialogTrigger>Open Dialog</DialogTrigger>
            <DialogContent>
              <DialogTitle>Confirm Action</DialogTitle>
              <DialogDescription>Dialog body copy.</DialogDescription>
              <DialogClose>Close</DialogClose>
            </DialogContent>
          </Dialog>

          <Drawer>
            <DrawerTrigger>Open Drawer</DrawerTrigger>
            <DrawerContent side="left" aria-label="Inspector Drawer">
              <DrawerTitle>Inspector</DrawerTitle>
            </DrawerContent>
          </Drawer>

          <Popover>
            <PopoverTrigger>Open Popover</PopoverTrigger>
            <PopoverContent>Popover Content</PopoverContent>
          </Popover>

          <Tooltip defaultOpen>
            <TooltipTrigger>Hover Target</TooltipTrigger>
            <TooltipContent>Tooltip Help</TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>,
    );

    expect(screen.getByRole('tooltip')).toHaveAttribute('data-motion-preset', 'popoverOrigin');

    fireEvent.click(screen.getByRole('button', { name: 'Open Dialog' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('data-motion-preset', 'dialogContent');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    fireEvent.click(screen.getByRole('button', { name: 'Open Drawer' }));
    const drawer = screen.getByRole('dialog', { name: 'Inspector' });
    expect(drawer).toHaveAttribute('data-motion-preset', 'drawerSlide');
    expect(drawer).toHaveAttribute('data-side', 'left');
    fireEvent.keyDown(document, { key: 'Escape' });

    fireEvent.click(screen.getByRole('button', { name: 'Open Popover' }));
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(screen.getByText('Popover Content')).toHaveAttribute(
      'data-motion-preset',
      'popoverOrigin',
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders integrated motion components safely under SSR renderToString', () => {
    const html = renderToString(
      <TesseraMotionProvider>
        <Button magnetic ripple effect="shimmer">
          SSR Button
        </Button>
        <Card tilt spotlight borderGlow reveal stagger>
          <CardTitle>SSR Card</CardTitle>
          <CardExpandableContent expanded={false}>Hidden</CardExpandableContent>
        </Card>
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">Tab A</TabsTrigger>
          </TabsList>
          <TabsContent value="a">Tab Body</TabsContent>
        </Tabs>
      </TesseraMotionProvider>,
    );

    expect(html).toContain('SSR Button');
    expect(html).toContain('SSR Card');
    expect(html).toContain('Tab Body');
  });
});
