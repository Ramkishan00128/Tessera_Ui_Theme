import { useMemo, useState } from 'react';
import { Badge, Button, Text } from '@tessera-ui/components';
import { MoonIcon, SlidersIcon, SunIcon } from '@tessera-ui/icons';
import {
  ALL_BUILTIN_THEMES,
  THEME_SCHEMA_VERSION,
  createThemeHistory,
  extendTheme,
  pushThemeHistory,
  redoThemeHistory,
  resolveColorScheme,
  undoThemeHistory,
  type ColorSchemePreference,
  type ThemeDefinition,
  type ThemeHistoryState,
  type ThemeStudioPersistedState,
  type ThemeVersionSnapshot,
} from '@tessera-ui/themes';
import { ColorStudioPanel } from './studio/ColorStudioPanel.tsx';
import {
  ImportExportPanel,
  ThemeLibraryPanel,
  ThemeOverviewPanel,
} from './studio/LibraryAndIOPanels.tsx';
import { ComponentStylingPanel, MotionStudioPanel } from './studio/MotionAndComponentPanels.tsx';
import { ThemePlaygroundPanel } from './studio/ThemePlaygroundPanel.tsx';
import {
  LayoutStudioPanel,
  ShadowStudioPanel,
  ShapeStudioPanel,
  TypographyStudioPanel,
} from './studio/TypographyLayoutShapePanels.tsx';
import { STUDIO_SECTIONS, type StudioSectionId } from './studio/studioTypes.ts';

export interface ThemeStudioProps {
  persistedState: ThemeStudioPersistedState;
  onPersistedStateChange: (next: ThemeStudioPersistedState) => void;
  activeDraft: ThemeDefinition;
  onDraftChange: (nextDraft: ThemeDefinition) => void;
}

export function ThemeStudio({
  persistedState,
  onPersistedStateChange,
  activeDraft,
  onDraftChange,
}: ThemeStudioProps) {
  const [section, setSection] = useState<StudioSectionId>('overview');
  const [showPlayground, setShowPlayground] = useState(true);
  const [announcement, setAnnouncement] = useState('');
  const [history, setHistory] = useState<ThemeHistoryState<ThemeDefinition>>(() =>
    createThemeHistory(activeDraft),
  );
  const [dirty, setDirty] = useState(false);

  const effectiveScheme = resolveColorScheme(persistedState.colorScheme);

  const allThemes = useMemo<ThemeDefinition[]>(() => {
    const map = new Map<string, ThemeDefinition>();
    for (const built of Object.values(ALL_BUILTIN_THEMES)) {
      map.set(built.id, built);
    }
    for (const custom of persistedState.customThemes) {
      map.set(custom.id, custom);
    }
    return Array.from(map.values());
  }, [persistedState.customThemes]);

  const savedBaseline = useMemo(
    () => allThemes.find((t) => t.id === activeDraft.id) ?? ALL_BUILTIN_THEMES['modern-light']!,
    [allThemes, activeDraft.id],
  );

  const announce = (msg: string) => {
    setAnnouncement(msg);
  };

  const applyDraftMutation = (updater: (prev: ThemeDefinition) => ThemeDefinition) => {
    const next = {
      ...updater(activeDraft),
      updatedAt: new Date().toISOString(),
    };
    setHistory((h) => pushThemeHistory(h, next));
    onDraftChange(next);
    setDirty(true);
  };

  const handleSelectTheme = (id: string) => {
    const target = allThemes.find((t) => t.id === id) ?? ALL_BUILTIN_THEMES['modern-light']!;
    setHistory(createThemeHistory(target));
    onDraftChange(target);
    setDirty(false);
    onPersistedStateChange({
      ...persistedState,
      activeThemeId: target.id,
      colorScheme: target.defaultColorScheme,
    });
    announce(`Loaded theme ${target.label}.`);
  };

  const handleSaveTheme = () => {
    const isBuiltIn = activeDraft.builtIn !== false && Boolean(ALL_BUILTIN_THEMES[activeDraft.id]);
    const now = new Date().toISOString();
    let savedTheme: ThemeDefinition;

    if (isBuiltIn) {
      // Saving edits to a built-in preset forks it safely into a custom theme
      const customId = `${activeDraft.id}-custom-${Date.now().toString(36).slice(-4)}`;
      savedTheme = {
        ...activeDraft,
        id: customId,
        label: `${activeDraft.label} Custom`,
        builtIn: false,
        inheritsFrom: activeDraft.id,
        version: THEME_SCHEMA_VERSION,
        createdAt: now,
        updatedAt: now,
      };
    } else {
      savedTheme = {
        ...activeDraft,
        builtIn: false,
        version: THEME_SCHEMA_VERSION,
        updatedAt: now,
      };
    }

    const existingIndex = persistedState.customThemes.findIndex((t) => t.id === savedTheme.id);
    const nextCustomThemes =
      existingIndex >= 0
        ? persistedState.customThemes.map((t, idx) => (idx === existingIndex ? savedTheme : t))
        : [...persistedState.customThemes, savedTheme];

    onPersistedStateChange({
      ...persistedState,
      activeThemeId: savedTheme.id,
      customThemes: nextCustomThemes,
    });
    onDraftChange(savedTheme);
    setHistory(createThemeHistory(savedTheme));
    setDirty(false);
    announce(`Saved ${savedTheme.label} to persistent theme library.`);
  };

  const handleResetDraft = () => {
    setHistory(createThemeHistory(savedBaseline));
    onDraftChange(savedBaseline);
    setDirty(false);
    announce(`Reset unsaved changes to ${savedBaseline.label}.`);
  };

  const handleUndo = () => {
    if (history.past.length === 0) return;
    const nextHistory = undoThemeHistory(history);
    setHistory(nextHistory);
    onDraftChange(nextHistory.present);
    setDirty(true);
    announce('Undid theme modification.');
  };

  const handleRedo = () => {
    if (history.future.length === 0) return;
    const nextHistory = redoThemeHistory(history);
    setHistory(nextHistory);
    onDraftChange(nextHistory.present);
    setDirty(true);
    announce('Redid theme modification.');
  };

  const handleCreateCustomTheme = (name: string, baseId: string) => {
    const base = allThemes.find((t) => t.id === baseId) ?? ALL_BUILTIN_THEMES['modern-light']!;
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const id = `${slug || 'custom'}-${Date.now().toString(36).slice(-4)}`;
    const now = new Date().toISOString();
    const created: ThemeDefinition = extendTheme(base, {
      id,
      label: name,
      direction: `Custom · ${base.label}`,
      description: `Custom theme derived from ${base.label}.`,
      builtIn: false,
      inheritsFrom: base.id,
      version: THEME_SCHEMA_VERSION,
      createdAt: now,
      updatedAt: now,
    });
    onPersistedStateChange({
      ...persistedState,
      activeThemeId: created.id,
      customThemes: [...persistedState.customThemes, created],
    });
    onDraftChange(created);
    setHistory(createThemeHistory(created));
    setDirty(false);
    announce(`Created custom theme ${created.label}.`);
  };

  const handleDuplicateTheme = (source: ThemeDefinition) => {
    const id = `${source.id}-copy-${Date.now().toString(36).slice(-4)}`;
    const now = new Date().toISOString();
    const copy: ThemeDefinition = {
      ...structuredClone(source),
      id,
      label: `${source.label} Copy`,
      builtIn: false,
      inheritsFrom: source.id,
      version: THEME_SCHEMA_VERSION,
      createdAt: now,
      updatedAt: now,
    };
    onPersistedStateChange({
      ...persistedState,
      activeThemeId: copy.id,
      customThemes: [...persistedState.customThemes, copy],
    });
    onDraftChange(copy);
    setHistory(createThemeHistory(copy));
    setDirty(false);
    announce(`Duplicated ${source.label}.`);
  };

  const handleRenameTheme = (id: string, nextLabel: string) => {
    const updatedCustom = persistedState.customThemes.map((t) =>
      t.id === id ? { ...t, label: nextLabel, updatedAt: new Date().toISOString() } : t,
    );
    onPersistedStateChange({ ...persistedState, customThemes: updatedCustom });
    if (activeDraft.id === id) {
      onDraftChange({ ...activeDraft, label: nextLabel });
    }
    announce(`Renamed theme to ${nextLabel}.`);
  };

  const handleDeleteTheme = (id: string) => {
    const nextCustom = persistedState.customThemes.filter((t) => t.id !== id);
    const fallback = ALL_BUILTIN_THEMES['modern-light']!;
    const deletingActive = persistedState.activeThemeId === id || activeDraft.id === id;

    onPersistedStateChange({
      ...persistedState,
      activeThemeId: deletingActive ? fallback.id : persistedState.activeThemeId,
      customThemes: nextCustom,
      favorites: persistedState.favorites.filter((f) => f !== id),
    });
    if (deletingActive) {
      onDraftChange(fallback);
      setHistory(createThemeHistory(fallback));
      setDirty(false);
    }
    announce('Deleted custom theme.');
  };

  const handleToggleFavorite = (id: string) => {
    const exists = persistedState.favorites.includes(id);
    const nextFavorites = exists
      ? persistedState.favorites.filter((f) => f !== id)
      : [...persistedState.favorites, id];
    onPersistedStateChange({ ...persistedState, favorites: nextFavorites });
  };

  const handleSaveSnapshot = (note: string) => {
    const currentList = persistedState.versionsByThemeId[activeDraft.id] ?? [];
    const snap: ThemeVersionSnapshot = {
      versionId: `v-${Date.now().toString(36)}`,
      timestamp: new Date().toISOString(),
      label: activeDraft.label,
      note,
      theme: structuredClone(activeDraft),
    };
    onPersistedStateChange({
      ...persistedState,
      versionsByThemeId: {
        ...persistedState.versionsByThemeId,
        [activeDraft.id]: [snap, ...currentList].slice(0, 15),
      },
    });
    announce(`Saved version snapshot: ${note}.`);
  };

  const handleRestoreSnapshot = (snap: ThemeVersionSnapshot) => {
    setHistory((h) => pushThemeHistory(h, snap.theme));
    onDraftChange(snap.theme);
    setDirty(true);
    announce(`Restored snapshot "${snap.note ?? snap.label}".`);
  };

  const handleImportOrGenerate = (imported: ThemeDefinition) => {
    const safeCustom: ThemeDefinition = {
      ...imported,
      builtIn: false,
      version: THEME_SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
    };
    const exists = persistedState.customThemes.some((t) => t.id === safeCustom.id);
    const nextCustom = exists
      ? persistedState.customThemes.map((t) => (t.id === safeCustom.id ? safeCustom : t))
      : [...persistedState.customThemes, safeCustom];
    onPersistedStateChange({
      ...persistedState,
      activeThemeId: safeCustom.id,
      colorScheme: safeCustom.defaultColorScheme,
      customThemes: nextCustom,
    });
    onDraftChange(safeCustom);
    setHistory(createThemeHistory(safeCustom));
    setDirty(false);
  };

  const activeSectionMeta = STUDIO_SECTIONS.find((s) => s.id === section)!;

  return (
    <div className="mx-auto flex w-full max-w-[92rem] flex-col gap-5 p-4 sm:p-6">
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      {/* Studio Workspace Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--ts-radius-surface)] border border-border-default bg-surface px-4 py-3.5 sm:px-5">
        <div className="flex flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-base font-semibold tracking-tight text-ink-primary">
              {activeDraft.label}
            </h1>
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              v{activeDraft.version ?? THEME_SCHEMA_VERSION}
            </span>
            {dirty && <Badge tone="warning">Unsaved changes</Badge>}
          </div>
          <Text role="caption" className="block">
            {activeSectionMeta.description}
          </Text>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center gap-1 rounded-[var(--ts-radius-control)] bg-muted p-0.5">
            {(['light', 'dark', 'system'] as ColorSchemePreference[]).map((pref) => (
              <button
                key={pref}
                type="button"
                aria-pressed={persistedState.colorScheme === pref}
                onClick={() => onPersistedStateChange({ ...persistedState, colorScheme: pref })}
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-[calc(var(--ts-radius-control)-2px)] px-2 py-1 text-xs font-medium capitalize transition-colors ${
                  persistedState.colorScheme === pref
                    ? 'bg-surface text-ink-primary shadow-xs'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {pref === 'light' && <SunIcon size={12} />}
                {pref === 'dark' && <MoonIcon size={12} />}
                {pref === 'system' && <SlidersIcon size={12} />}
                <span>{pref}</span>
              </button>
            ))}
          </div>

          <Button
            size="sm"
            variant="outline"
            disabled={history.past.length === 0}
            onClick={handleUndo}
          >
            Undo
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={history.future.length === 0}
            onClick={handleRedo}
          >
            Redo
          </Button>
          <Button size="sm" variant="outline" disabled={!dirty} onClick={handleResetDraft}>
            Reset
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleDuplicateTheme(activeDraft)}>
            Duplicate
          </Button>
          {activeDraft.builtIn === false && (
            <Button size="sm" variant="ghost" onClick={() => handleDeleteTheme(activeDraft.id)}>
              Delete
            </Button>
          )}
          <Button size="sm" variant="solid" onClick={handleSaveTheme}>
            Save Theme
          </Button>
          <Button
            size="sm"
            variant={showPlayground ? 'secondary' : 'outline'}
            onClick={() => setShowPlayground((v) => !v)}
          >
            {showPlayground ? 'Hide Playground' : 'Show Playground'}
          </Button>
        </div>
      </div>

      {/* Studio Navigation + Editor + Real-Time Component Playground */}
      <div
        className={`grid grid-cols-1 items-start gap-5 ${
          showPlayground
            ? 'lg:grid-cols-[14.5rem_minmax(0,1fr)] 2xl:grid-cols-[14.5rem_minmax(0,1fr)_31rem]'
            : 'lg:grid-cols-[14.5rem_minmax(0,1fr)]'
        }`}
      >
        <nav
          aria-label="Theme Studio Sections"
          className="flex gap-1 overflow-x-auto rounded-[var(--ts-radius-surface)] border border-border-subtle bg-surface p-2 lg:sticky lg:top-20 lg:flex-col"
        >
          {STUDIO_SECTIONS.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setSection(item.id)}
                className={`whitespace-nowrap shrink-0 rounded-[var(--ts-radius-control)] px-3 py-2 text-left text-xs font-medium transition-colors ${
                  active
                    ? 'bg-accent-soft text-accent-ink font-semibold'
                    : 'text-ink-secondary hover:bg-muted hover:text-ink-primary'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <main className="min-w-0">
          {section === 'overview' && (
            <ThemeOverviewPanel
              theme={activeDraft}
              effectiveScheme={effectiveScheme}
              onSelectTheme={handleSelectTheme}
            />
          )}
          {section === 'colors' && (
            <ColorStudioPanel
              theme={activeDraft}
              effectiveScheme={effectiveScheme}
              onUpdateTheme={applyDraftMutation}
              onApplyGeneratedTheme={handleImportOrGenerate}
              onAnnounce={announce}
            />
          )}
          {section === 'typography' && (
            <TypographyStudioPanel
              theme={activeDraft}
              onUpdateTheme={applyDraftMutation}
              onAnnounce={announce}
            />
          )}
          {section === 'layout' && (
            <LayoutStudioPanel
              theme={activeDraft}
              onUpdateTheme={applyDraftMutation}
              onAnnounce={announce}
            />
          )}
          {section === 'shape' && (
            <ShapeStudioPanel
              theme={activeDraft}
              onUpdateTheme={applyDraftMutation}
              onAnnounce={announce}
            />
          )}
          {section === 'shadow' && (
            <ShadowStudioPanel
              theme={activeDraft}
              onUpdateTheme={applyDraftMutation}
              onAnnounce={announce}
            />
          )}
          {section === 'motion' && (
            <MotionStudioPanel
              theme={activeDraft}
              onUpdateTheme={applyDraftMutation}
              onAnnounce={announce}
            />
          )}
          {section === 'components' && (
            <ComponentStylingPanel
              theme={activeDraft}
              onUpdateTheme={applyDraftMutation}
              onAnnounce={announce}
            />
          )}
          {section === 'library' && (
            <ThemeLibraryPanel
              activeTheme={activeDraft}
              allThemes={allThemes}
              favorites={persistedState.favorites}
              versions={persistedState.versionsByThemeId[activeDraft.id] ?? []}
              onSelectTheme={handleSelectTheme}
              onCreateTheme={handleCreateCustomTheme}
              onDuplicateTheme={handleDuplicateTheme}
              onRenameTheme={handleRenameTheme}
              onDeleteTheme={handleDeleteTheme}
              onToggleFavorite={handleToggleFavorite}
              onSaveSnapshot={handleSaveSnapshot}
              onRestoreSnapshot={handleRestoreSnapshot}
            />
          )}
          {section === 'io' && (
            <ImportExportPanel
              theme={activeDraft}
              onImportTheme={handleImportOrGenerate}
              onAnnounce={announce}
            />
          )}
        </main>

        {showPlayground && (
          <div className="min-w-0 2xl:sticky 2xl:top-20 lg:col-span-2 2xl:col-span-1">
            <ThemePlaygroundPanel theme={activeDraft} studioScheme={effectiveScheme} />
          </div>
        )}
      </div>
    </div>
  );
}
