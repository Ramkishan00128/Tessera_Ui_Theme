import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IconProvider, SearchIcon, TesseraMarkIcon } from '../src/index.tsx';

describe('@tessera-ui/icons', () => {
  it('hides decorative icons from screen readers by default and exposes labeled icons', () => {
    const { container } = render(
      <>
        <SearchIcon data-testid="decorative" />
        <TesseraMarkIcon label="Tessera brand mark" />
      </>,
    );

    const decorative = container.querySelector('[data-testid="decorative"]');
    expect(decorative).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('img', { name: 'Tessera brand mark' })).toBeInTheDocument();
  });

  it('inherits size and strokeWidth from IconProvider', () => {
    const { container } = render(
      <IconProvider size={20} strokeWidth={2.25}>
        <SearchIcon data-testid="sized" />
      </IconProvider>,
    );
    const svg = container.querySelector('[data-testid="sized"]');
    expect(svg).toHaveAttribute('width', '20');
    expect(svg).toHaveAttribute('stroke-width', '2.25');
  });
});
