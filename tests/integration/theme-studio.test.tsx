import { useState } from 'react';
import { renderToString } from 'react-dom/server';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  ToastProvider,
  TooltipProvider,
} from '@tessera-ui/components';
import { TesseraProvider, ThemeScope } from '@tessera-ui/core';
import { TesseraMotionProvider } from '@tessera-ui/motion';
import {
  DEFAULT_PERSISTED_STUDIO_STATE,
  STUDIO_THEME_PRESETS,
  getThemeInitScript,
  getThemeInlineStyleVars,
  type ThemeDefinition,
  type ThemeStudioPersistedState,
} from '@tessera-ui/themes';
import { ThemeStudio } from '../../src/components/ThemeStudio.tsx';

function Harness() {
  const [persistedState, setPersistedState] = useState<ThemeStudioPersistedState>(
    DEFAULT_PERSISTED_STUDIO_STATE,
  );
  const [activeDraft, setActiveDraft] = useState<ThemeDefinition>(
    STUDIO_THEME_PRESETS['modern-light'],
  );

  return (
    <TesseraProvider
      theme={activeDraft.id}
      colorScheme={persistedState.colorScheme === 'system' ? 'light' : persistedState.colorScheme}
      density={activeDraft.config.density}
      tokens={getThemeInlineStyleVars(activeDraft, 'light')}
      componentOverrides={activeDraft.componentOverrides}
    >
      <TesseraMotionProvider>
        <TooltipProvider>
          <ToastProvider>
            <ThemeStudio
              persistedState={persistedState}
              onPersistedStateChange={setPersistedState}
              activeDraft={activeDraft}
              onDraftChange={setActiveDraft}
            />
          </ToastProvider>
        </TooltipProvider>
      </TesseraMotionProvider>
    </TesseraProvider>
  );
}

describe('Phase 7 Theme Studio Integration, Accessibility & SSR', () => {
  it('propagates component-level overrides via TesseraProvider and ThemeScope without mutating siblings', () => {
    const { container } = render(
      <TesseraProvider
        theme="modern-light"
        colorScheme="light"
        componentOverrides={{
          button: { radius: '9999px', paddingX: '1.5rem' },
        }}
      >
        <Button>Global Pill</Button>
        <ThemeScope
          componentOverrides={{
            card: { radius: '2px', border: 'oklch(0.5 0.2 260)' },
          }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Scoped Card</CardTitle>
            </CardHeader>
          </Card>
        </ThemeScope>
      </TesseraProvider>,
    );

    const outer = container.querySelector('[data-theme="modern-light"]');
    expect(outer?.getAttribute('style')).toContain('--ts-comp-button-radius: 9999px');
    expect(outer?.getAttribute('style')).not.toContain('--ts-comp-card-radius');
  });

  it('supports SSR renderToString cleanly alongside anti-FOUC init script', () => {
    const html = renderToString(
      <TesseraProvider theme="midnight" colorScheme="dark" density="comfortable">
        <Button variant="solid">SSR Ready</Button>
      </TesseraProvider>,
    );
    expect(html).toContain('data-theme="midnight"');
    expect(html).toContain('data-color-scheme="dark"');
    expect(getThemeInitScript({ defaultTheme: 'midnight' })).toContain('midnight');
  });

  it('supports preset switching, theme creation/duplication/deletion, undo/redo, and JSON I/O workflows', async () => {
    const { container } = render(<Harness />);

    // 1. Verify initial render & axe-core accessibility compliance
    const results = await axe(container);
    expect(results).toHaveNoViolations();

    // 2. Switch built-in preset from Overview
    fireEvent.click(screen.getByRole('button', { name: /Ocean/i }));
    expect(screen.getAllByText('Ocean').length).toBeGreaterThan(0);

    // 3. Navigate to Shape Studio, edit radius -> Unsaved changes & Undo/Redo
    fireEvent.click(screen.getByRole('button', { name: 'Shape Studio' }));
    fireEvent.click(screen.getByRole('button', { name: 'full' }));
    expect(screen.getByText('Unsaved changes')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByRole('button', { name: 'Redo' })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Redo' }));

    // 4. Navigate to Theme Library -> Create custom theme and delete it
    fireEvent.click(screen.getByRole('button', { name: 'Theme Library' }));
    fireEvent.change(screen.getByLabelText('Theme Name'), {
      target: { value: 'Enterprise Cobalt' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create Theme' }));
    expect(screen.getAllByText('Enterprise Cobalt').length).toBeGreaterThan(0);

    // Duplicate active theme (Enterprise Cobalt) via workspace bar Duplicate button
    const duplicateButtons = screen.getAllByRole('button', { name: 'Duplicate' });
    fireEvent.click(duplicateButtons[0]!);
    expect(screen.getAllByText('Enterprise Cobalt Copy').length).toBeGreaterThan(0);

    // Delete the duplicated custom theme
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.queryByText('Enterprise Cobalt Copy')).not.toBeInTheDocument();

    // 5. Navigate to Import & Export -> test malformed payload rejection & valid v2 round-trip
    fireEvent.click(screen.getByRole('button', { name: 'Import and Export' }));
    fireEvent.click(screen.getByRole('button', { name: 'Load Active JSON' }));
    fireEvent.click(screen.getByRole('button', { name: 'Validate & Apply Theme' }));
    expect(screen.getByText(/Theme validated and imported cleanly/i)).toBeInTheDocument();

    const textarea = screen.getByLabelText('Theme JSON import input');
    fireEvent.change(textarea, { target: { value: '{ invalid json' } });
    fireEvent.click(screen.getByRole('button', { name: 'Validate & Apply Theme' }));
    expect(screen.getByText('Schema Validation Failed')).toBeInTheDocument();
  });
});
