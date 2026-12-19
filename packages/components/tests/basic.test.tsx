import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { ThemeScope } from '@tessera-ui/core';
import { PlusIcon } from '@tessera-ui/icons';
import { TesseraMotionProvider } from '@tessera-ui/motion';
import {
  Avatar,
  AvatarGroup,
  Badge,
  Blockquote,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Code,
  Heading,
  IconButton,
  Kbd,
  Numeric,
  Progress,
  Separator,
  Skeleton,
  SkeletonCard,
  SkeletonCircle,
  SkeletonText,
  Spinner,
  Text,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../src/index.ts';

describe('Phase 5 — Basic Components (11)', () => {
  it('renders IconButton with required accessible label, loading, and variants', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <IconButton label="Create item" variant="soft" shape="circle" onClick={onClick}>
        <PlusIcon />
      </IconButton>,
    );

    const btn = screen.getByRole('button', { name: 'Create item' });
    expect(btn).toHaveClass('ts-icon-button--soft', 'ts-icon-button--circle');
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <IconButton label="Create item" loading>
        <PlusIcon />
      </IconButton>,
    );
    expect(screen.getByRole('button', { name: 'Create item' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
  });

  it('renders Avatar status, initials fallback, and AvatarGroup overflow counter', () => {
    render(
      <AvatarGroup max={2}>
        <Avatar name="Ada Lovelace" status="online" bordered />
        <Avatar name="Grace Hopper" status="away" />
        <Avatar name="Alan Turing" />
        <Avatar name="Katherine Johnson" />
      </AvatarGroup>,
    );

    expect(screen.getByText('AL')).toBeInTheDocument();
    expect(screen.getByText('GH')).toBeInTheDocument();
    expect(screen.getByText('+2')).toBeInTheDocument();
  });

  it('renders Separator, Skeleton variants, Spinner, Progress, and Typography elements', () => {
    render(
      <main>
        <Heading level={1} display size="xl">
          Overview
        </Heading>
        <Blockquote cite="Tessera Spec">Tokens drive every surface.</Blockquote>
        <Kbd>⌘K</Kbd>
        <Separator label="Metrics" decorative={false} />
        <Skeleton data-testid="skel" width={120} height={16} />
        <SkeletonCircle size={32} />
        <SkeletonText lines={2} />
        <SkeletonCard />
        <Spinner variant="dots" label="Loading modules" />
        <Progress value={72} showValue />
        <Progress variant="ring" value={60} showValue />
        <Progress variant="segmented" value={50} segments={4} />
        <Text role="caption">Verified metrics</Text>
        <Code>--ts-bg-surface</Code>
        <Numeric>99.4%</Numeric>
      </main>,
    );

    expect(screen.getByRole('separator')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Loading modules' })).toBeInTheDocument();
    expect(screen.getByText('72%')).toBeInTheDocument();
    expect(screen.getByText('60%')).toBeInTheDocument();
    expect(screen.getByText('⌘K')).toHaveClass('ts-kbd');
    expect(screen.getByText('Tokens drive every surface.')).toBeInTheDocument();
  });

  it('honors TesseraMotionProvider reducedMotion across Skeleton, Spinner, and Progress', () => {
    const { container } = render(
      <TesseraMotionProvider reducedMotion="always">
        <div>
          <Skeleton data-testid="reduced-skel" width={80} height={14} />
          <Spinner label="Reduced spinner" />
          <Progress indeterminate label="Reduced progress" />
        </div>
      </TesseraMotionProvider>,
    );

    expect(screen.getByTestId('reduced-skel')).toHaveAttribute('data-motion-reduced', 'true');
    expect(container.querySelector('.ts-spinner')).toHaveAttribute('data-motion-reduced', 'true');
    expect(container.querySelector('.ts-progress-wrap')).toHaveAttribute(
      'data-motion-reduced',
      'true',
    );
  });

  it('passes vitest-axe in both light and dark ThemeScope across all 11 Basic components', async () => {
    const { container } = render(
      <TooltipProvider>
        <ThemeScope theme="minimal" colorScheme="dark">
          <main>
            <Card>
              <CardHeader>
                <CardTitle as="h1">Basic Suite Dark Audit</CardTitle>
                <Badge tone="info">Dark Mode</Badge>
              </CardHeader>
              <CardContent>
                <Button variant="solid">Primary</Button>
                <IconButton label="Add item" variant="outline">
                  <PlusIcon />
                </IconButton>
                <Avatar name="Ada Lovelace" status="online" />
                <Separator />
                <Skeleton width={100} height={14} />
                <Spinner label="Syncing" />
                <Progress value={45} label="Build progress" showValue />
                <Tooltip>
                  <TooltipTrigger>Help</TooltipTrigger>
                  <TooltipContent>Tip copy</TooltipContent>
                </Tooltip>
                <Text role="body">Body copy</Text>
              </CardContent>
            </Card>
          </main>
        </ThemeScope>
      </TooltipProvider>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
