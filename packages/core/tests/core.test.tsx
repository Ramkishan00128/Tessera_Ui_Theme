import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TESSERA_CONFIG,
  TesseraProvider,
  ThemeScope,
  useTesseraConfig,
} from '../src/index.tsx';

function ConfigProbe() {
  const cfg = useTesseraConfig();
  return (
    <div data-testid="probe">
      {cfg.theme}|{cfg.density}|{cfg.motionMode}|{cfg.dir}|{cfg.colorScheme}
    </div>
  );
}

describe('@tessera-ui/core', () => {
  it('provides sensible defaults when unwrapped', () => {
    render(<ConfigProbe />);
    expect(screen.getByTestId('probe').textContent).toBe(
      `${DEFAULT_TESSERA_CONFIG.theme}|${DEFAULT_TESSERA_CONFIG.density}|${DEFAULT_TESSERA_CONFIG.motionMode}|${DEFAULT_TESSERA_CONFIG.dir}|${DEFAULT_TESSERA_CONFIG.colorScheme}`,
    );
  });

  it('inherits and overrides nested ThemeScope config and custom CSS tokens', () => {
    const { container } = render(
      <TesseraProvider theme="editorial" density="compact" colorScheme="light">
        <ThemeScope
          theme="luxury"
          colorScheme="dark"
          dir="rtl"
          tokens={{ 'accent-solid': 'oklch(0.72 0.12 82)' }}
        >
          <ConfigProbe />
        </ThemeScope>
      </TesseraProvider>,
    );
    expect(screen.getByTestId('probe').textContent).toBe('luxury|compact|css|rtl|dark');
    const nestedRoot = container.querySelector('[data-theme="luxury"]');
    expect(nestedRoot).toHaveAttribute('data-color-scheme', 'dark');
    expect(nestedRoot).toHaveClass('dark');
    expect((nestedRoot as HTMLElement).style.getPropertyValue('--ts-accent-solid')).toBe(
      'oklch(0.72 0.12 82)',
    );
  });
});
