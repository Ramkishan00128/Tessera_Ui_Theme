import { StrictMode, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';
import '@tessera-ui/themes/all.css';
import '@tessera-ui/components/styles.css';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Stack,
  ToastProvider,
  TooltipProvider,
} from '@tessera-ui/components';
import {
  ALL_BUILTIN_THEMES,
  LocalStorageThemeAdapter,
  STUDIO_THEME_PRESETS,
  applyThemeToDocument,
  getThemeInlineStyleVars,
  resolveColorScheme,
  resolveSemanticTokens,
  type StudioPresetId,
  type ThemeDefinition,
  type ThemeStudioPersistedState,
} from '@tessera-ui/themes';
import { validateContrastPairs } from '@tessera-ui/tokens';

function StudioApp() {
  const storage = useMemo(() => new LocalStorageThemeAdapter(), []);
  const [state, setState] = useState<ThemeStudioPersistedState>(() => storage.load());
  const activeTheme: ThemeDefinition = useMemo(() => {
    const custom = state.customThemes.find((t) => t.id === state.activeThemeId);
    return (
      custom ?? ALL_BUILTIN_THEMES[state.activeThemeId] ?? STUDIO_THEME_PRESETS['modern-light']
    );
  }, [state]);

  const effectiveScheme = resolveColorScheme(state.colorScheme);
  const inlineVars = useMemo(
    () => getThemeInlineStyleVars(activeTheme, effectiveScheme),
    [activeTheme, effectiveScheme],
  );
  const audits = useMemo(
    () => validateContrastPairs(resolveSemanticTokens(activeTheme, effectiveScheme)),
    [activeTheme, effectiveScheme],
  );

  useEffect(() => {
    applyThemeToDocument(activeTheme, effectiveScheme);
  }, [activeTheme, effectiveScheme]);

  return (
    <div
      data-tessera-root=""
      data-theme={activeTheme.id}
      data-color-scheme={effectiveScheme}
      data-density={activeTheme.config.density}
      className={effectiveScheme === 'dark' ? 'dark' : undefined}
      style={inlineVars as CSSProperties}
    >
      <TooltipProvider>
        <ToastProvider>
          <main style={{ maxWidth: 960, margin: '2.5rem auto', padding: '0 1.5rem' }}>
            <Card>
              <CardHeader>
                <CardTitle>Tessera Theme Studio Package Shell</CardTitle>
                <Badge tone="accent">{activeTheme.label}</Badge>
              </CardHeader>
              <CardContent>
                <Stack gap="md">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {(Object.keys(STUDIO_THEME_PRESETS) as StudioPresetId[]).map((id) => (
                      <Button
                        key={id}
                        variant={activeTheme.id === id ? 'solid' : 'outline'}
                        size="sm"
                        onClick={() => {
                          const nextState: ThemeStudioPersistedState = {
                            ...state,
                            activeThemeId: id,
                            colorScheme: STUDIO_THEME_PRESETS[id].defaultColorScheme,
                          };
                          setState(nextState);
                          storage.save(nextState);
                        }}
                      >
                        {STUDIO_THEME_PRESETS[id].label}
                      </Button>
                    ))}
                  </div>
                  <div>
                    Contrast checks passing: {audits.filter((a) => a.passes).length}/{audits.length}
                  </div>
                </Stack>
              </CardContent>
            </Card>
          </main>
        </ToastProvider>
      </TooltipProvider>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StudioApp />
  </StrictMode>,
);
