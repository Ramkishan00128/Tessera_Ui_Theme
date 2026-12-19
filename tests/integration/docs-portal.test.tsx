import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import App from '../../src/App.tsx';
import { GUIDE_TOPICS } from '../../src/docs/guidesData.ts';

describe('Phase 10 Documentation Website & Playground Integration', () => {
  it('navigates across Overview, Getting Started guides, Components, Playground, Ecosystem, and Search modal', async () => {
    const { container } = render(<App />);

    // Overview loads cleanly
    expect(
      screen.getByRole('heading', { name: /Token-Native React UI Ecosystem/i }),
    ).toBeInTheDocument();
    const overviewAxe = await axe(container);
    expect(overviewAxe).toHaveNoViolations();

    // Guides view & all 15 topics
    expect(GUIDE_TOPICS).toHaveLength(15);
    fireEvent.click(screen.getByRole('button', { name: 'Guides' }));
    expect(
      await screen.findByRole('heading', { name: 'Installation Overview' }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Next: Project Initialization/i }));
    expect(screen.getByRole('heading', { name: 'Project Initialization' })).toBeInTheDocument();

    // Components Docs view
    fireEvent.click(screen.getByRole('button', { name: 'Components' }));
    expect(await screen.findByRole('heading', { name: 'Button' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Props & API Reference/i })).toBeInTheDocument();

    // Toggle JS vs TS examples
    fireEvent.click(screen.getByRole('button', { name: 'JavaScript (.jsx)' }));
    fireEvent.click(screen.getByRole('button', { name: 'TypeScript (.tsx)' }));

    // Playground view: viewport frames, prop controls, live JSX edit, reset, error resilience
    fireEvent.click(screen.getByRole('button', { name: 'Playground' }));
    const viewportFrame = await screen.findByTestId('playground-viewport-frame');
    expect(viewportFrame.style.width).toBe('100%');

    fireEvent.click(screen.getByRole('button', { name: 'Mobile (375px)' }));
    expect(viewportFrame.style.width).toBe('375px');

    const editor = screen.getByLabelText('Editable JSX playground source');
    fireEvent.change(editor, {
      target: { value: `<Badge tone="success">Edited Live</Badge>` },
    });
    expect(screen.getByText('Edited Live')).toBeInTheDocument();

    fireEvent.change(editor, {
      target: { value: `<UnclosedComponent` },
    });
    expect(screen.getByRole('alert')).toHaveTextContent(/JSX Sandbox Error/i);

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    // Ecosystem views (API Reference, Registry Explorer, Theme Studio, Motion Playground)
    fireEvent.click(screen.getByRole('button', { name: 'Ecosystem' }));
    expect(
      await screen.findByRole('heading', { name: 'Monorepo API Reference' }),
    ).toBeInTheDocument();

    const subNav = screen.getByRole('navigation', { name: 'Ecosystem and Studios navigation' });
    fireEvent.click(within(subNav).getByRole('button', { name: /Registry \(113\)/i }));
    expect(
      await screen.findByRole('heading', { name: /Component & Theme Registry Explorer/i }),
    ).toBeInTheDocument();

    fireEvent.click(within(subNav).getByRole('button', { name: 'Theme Studio' }));
    expect(
      await screen.findByRole('navigation', { name: 'Theme Studio Sections' }),
    ).toBeInTheDocument();

    fireEvent.click(within(subNav).getByRole('button', { name: 'Motion Playground' }));
    expect(await screen.findByRole('heading', { name: /Live Preset Stage/i })).toBeInTheDocument();

    // Global Cmd+K Search Dialog
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    const searchDialog = await screen.findByRole('dialog', {
      name: 'Search Tessera UI documentation',
    });
    const searchInput = within(searchDialog).getByLabelText('Search query');
    fireEvent.change(searchInput, { target: { value: 'Accordion' } });
    fireEvent.keyDown(searchDialog, { key: 'Enter' });

    // Dialog closes and navigates to Accordion documentation
    expect(
      screen.queryByRole('dialog', { name: 'Search Tessera UI documentation' }),
    ).not.toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Accordion' })).toBeInTheDocument();

    const finalAxe = await axe(container);
    expect(finalAxe).toHaveNoViolations();
  });
});
