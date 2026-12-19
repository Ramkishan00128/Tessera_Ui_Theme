import { useRef, useState, type ChangeEvent } from 'react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Code,
  Heading,
  Numeric,
  Stack,
  Text,
} from '@tessera-ui/components';
import { CheckIcon, CopyIcon, PlusIcon, TrashIcon, UploadIcon } from '@tessera-ui/icons';
import {
  STUDIO_THEME_PRESETS,
  exportThemeCssConfig,
  exportThemeJson,
  exportThemeTypeScript,
  importThemeJsonDetailed,
  resolveSemanticTokens,
  serializeThemeToCss,
  type ThemeDefinition,
  type ThemeValidationResult,
  type ThemeVersionSnapshot,
} from '@tessera-ui/themes';
import { validateContrastPairs } from '@tessera-ui/tokens';

const PRESET_LIST = Object.values(STUDIO_THEME_PRESETS);

interface ThemeOverviewPanelProps {
  theme: ThemeDefinition;
  effectiveScheme: 'light' | 'dark';
  onSelectTheme: (id: string) => void;
}

export function ThemeOverviewPanel({
  theme,
  effectiveScheme,
  onSelectTheme,
}: ThemeOverviewPanelProps) {
  const resolved = resolveSemanticTokens(theme, effectiveScheme);
  const audits = validateContrastPairs(resolved);
  const passCount = audits.filter((a) => a.passes).length;

  return (
    <Stack gap="lg">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Text role="caption">
                Schema v{theme.version ?? '2.0.0'} · {theme.direction}
              </Text>
              <Heading level={2} display size="lg" className="mt-1">
                {theme.label}
              </Heading>
              <CardDescription className="mt-1">{theme.description}</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={passCount === audits.length ? 'success' : 'warning'}>
                {passCount}/{audits.length} WCAG AA
              </Badge>
              <Badge tone="neutral">{effectiveScheme}</Badge>
              <Badge tone="neutral">{theme.config.density}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Canvas', token: 'bg-canvas' as const },
              { label: 'Surface', token: 'bg-surface' as const },
              { label: 'Primary Accent', token: 'accent-solid' as const },
              { label: 'Secondary', token: 'secondary-solid' as const },
            ].map((swatch) => (
              <div
                key={swatch.token}
                className="flex items-center gap-2.5 rounded-[var(--ts-radius-control)] border border-border-subtle bg-canvas p-2.5"
              >
                <span
                  className="h-7 w-7 shrink-0 rounded-[var(--ts-radius-xs)] border border-border-default"
                  style={{ backgroundColor: resolved[swatch.token] }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium text-ink-primary">
                    {swatch.label}
                  </div>
                  <div className="truncate font-mono text-[11px] text-ink-muted">
                    {resolved[swatch.token]}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>14 Built-in Cohesive Presets</CardTitle>
          <CardDescription>
            Select any foundation preset to inspect, customize, duplicate, or export.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PRESET_LIST.map((preset) => {
              const active = theme.id === preset.id;
              const presetTokens = resolveSemanticTokens(preset, preset.defaultColorScheme);
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectTheme(preset.id)}
                  className={`flex flex-col gap-2 rounded-[var(--ts-radius-surface)] border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-accent bg-accent-soft text-accent-ink'
                      : 'border-border-subtle bg-canvas text-ink-primary hover:border-border-default'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{preset.label}</span>
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-border-default"
                        style={{ backgroundColor: presetTokens['bg-canvas'] }}
                      />
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-border-default"
                        style={{ backgroundColor: presetTokens['accent-solid'] }}
                      />
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-border-default"
                        style={{ backgroundColor: presetTokens['secondary-solid'] }}
                      />
                    </span>
                  </div>
                  <span className="line-clamp-2 text-[11px] text-ink-secondary">
                    {preset.description}
                  </span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </Stack>
  );
}

interface ThemeLibraryPanelProps {
  activeTheme: ThemeDefinition;
  allThemes: ThemeDefinition[];
  favorites: string[];
  versions: ThemeVersionSnapshot[];
  onSelectTheme: (id: string) => void;
  onCreateTheme: (name: string, baseId: string) => void;
  onDuplicateTheme: (source: ThemeDefinition) => void;
  onRenameTheme: (id: string, nextLabel: string) => void;
  onDeleteTheme: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onSaveSnapshot: (note: string) => void;
  onRestoreSnapshot: (snapshot: ThemeVersionSnapshot) => void;
}

export function ThemeLibraryPanel({
  activeTheme,
  allThemes,
  favorites,
  versions,
  onSelectTheme,
  onCreateTheme,
  onDuplicateTheme,
  onRenameTheme,
  onDeleteTheme,
  onToggleFavorite,
  onSaveSnapshot,
  onRestoreSnapshot,
}: ThemeLibraryPanelProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'builtin' | 'custom' | 'favorites'>('all');
  const [newName, setNewName] = useState('');
  const [newBase, setNewBase] = useState('modern-light');
  const [renameDraft, setRenameDraft] = useState('');
  const [snapshotNote, setSnapshotNote] = useState('');

  const filtered = allThemes.filter((item) => {
    const matchesSearch =
      !search.trim() ||
      item.label.toLowerCase().includes(search.toLowerCase()) ||
      item.direction.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === 'builtin') return item.builtIn !== false;
    if (filter === 'custom') return item.builtIn === false;
    if (filter === 'favorites') return favorites.includes(item.id);
    return true;
  });

  return (
    <Stack gap="lg">
      <Card>
        <CardHeader>
          <CardTitle>Create New Custom Theme</CardTitle>
          <CardDescription>
            Inherit from any built-in or saved theme and manage custom variations in persistent
            storage.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_13rem_auto] sm:items-end">
            <div className="flex flex-col gap-1">
              <label htmlFor="lib-new-name" className="ts-text ts-text--label ts-text--label-sm">
                Theme Name
              </label>
              <input
                id="lib-new-name"
                type="text"
                placeholder="e.g. Acme Enterprise Brand"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-3 text-xs text-ink-primary"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="lib-new-base" className="ts-text ts-text--label ts-text--label-sm">
                Inherits From
              </label>
              <select
                id="lib-new-base"
                value={newBase}
                onChange={(e) => setNewBase(e.target.value)}
                className="h-[var(--ts-control-height-sm)] rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2 text-xs text-ink-primary"
              >
                {allThemes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <Button
              size="sm"
              variant="solid"
              onClick={() => {
                if (!newName.trim()) return;
                onCreateTheme(newName.trim(), newBase);
                setNewName('');
              }}
            >
              <PlusIcon size={14} />
              <span className="whitespace-nowrap">Create Theme</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Theme Registry ({filtered.length})</CardTitle>
              <CardDescription>
                Search, favorite, duplicate, rename, or remove themes.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                aria-label="Search themes"
                placeholder="Search presets..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-[var(--ts-control-height-sm)] w-44 rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-2.5 text-xs text-ink-primary"
              />
              {(['all', 'builtin', 'custom', 'favorites'] as const).map((tab) => (
                <Button
                  key={tab}
                  size="sm"
                  variant={filter === tab ? 'solid' : 'outline'}
                  onClick={() => setFilter(tab)}
                >
                  {tab === 'builtin' ? 'Built-in' : tab[0]!.toUpperCase() + tab.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="divide-y divide-border-subtle">
          {filtered.map((item) => {
            const isActive = item.id === activeTheme.id;
            const isFav = favorites.includes(item.id);
            const isCustom = item.builtIn === false;
            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-ink-primary">{item.label}</span>
                    {isCustom ? (
                      <Badge tone="accent">Custom</Badge>
                    ) : (
                      <Badge tone="neutral">Built-in</Badge>
                    )}
                    {isActive && <Badge tone="success">Active</Badge>}
                  </div>
                  <Text role="caption">
                    {item.direction} · <Code>{item.id}</Code>
                  </Text>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    size="sm"
                    variant={isActive ? 'solid' : 'outline'}
                    onClick={() => onSelectTheme(item.id)}
                  >
                    {isActive ? 'Selected' : 'Load'}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => onToggleFavorite(item.id)}>
                    {isFav ? 'Unfavorite' : 'Favorite'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => onDuplicateTheme(item)}>
                    Duplicate
                  </Button>
                  {isCustom && (
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Delete ${item.label}`}
                      onClick={() => onDeleteTheme(item.id)}
                    >
                      <TrashIcon size={14} />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <Text role="body" tone="secondary" className="py-4 text-center">
              No themes match the current filter.
            </Text>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {activeTheme.builtIn === false && (
          <Card>
            <CardHeader>
              <CardTitle>Rename Active Custom Theme</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <input
                  type="text"
                  aria-label="New theme label"
                  placeholder={activeTheme.label}
                  value={renameDraft}
                  onChange={(e) => setRenameDraft(e.target.value)}
                  className="h-[var(--ts-control-height-sm)] flex-1 rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-3 text-xs text-ink-primary"
                />
                <Button
                  size="sm"
                  variant="solid"
                  onClick={() => {
                    if (!renameDraft.trim()) return;
                    onRenameTheme(activeTheme.id, renameDraft.trim());
                    setRenameDraft('');
                  }}
                >
                  Rename
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className={activeTheme.builtIn === false ? '' : 'lg:col-span-2'}>
          <CardHeader>
            <CardTitle>Version History ({versions.length})</CardTitle>
            <CardDescription>
              Save milestone snapshots for {activeTheme.label} and roll back anytime.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Stack gap="md">
              <div className="flex gap-2">
                <input
                  type="text"
                  aria-label="Version snapshot note"
                  placeholder="Snapshot note (e.g. Updated dark surface contrast)"
                  value={snapshotNote}
                  onChange={(e) => setSnapshotNote(e.target.value)}
                  className="h-[var(--ts-control-height-sm)] flex-1 rounded-[var(--ts-radius-control)] border border-border-default bg-surface px-3 text-xs text-ink-primary"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    onSaveSnapshot(snapshotNote.trim() || 'Manual checkpoint');
                    setSnapshotNote('');
                  }}
                >
                  Save Snapshot
                </Button>
              </div>

              {versions.length > 0 && (
                <div className="divide-y divide-border-subtle">
                  {versions.map((snap) => (
                    <div
                      key={snap.versionId}
                      className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
                    >
                      <div>
                        <div className="text-xs font-medium text-ink-primary">
                          {snap.note ?? snap.label}
                        </div>
                        <Text role="caption">
                          <Numeric size="sm">{new Date(snap.timestamp).toLocaleString()}</Numeric>
                        </Text>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => onRestoreSnapshot(snap)}>
                        Restore
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Stack>
          </CardContent>
        </Card>
      </div>
    </Stack>
  );
}

interface ImportExportPanelProps {
  theme: ThemeDefinition;
  onImportTheme: (imported: ThemeDefinition) => void;
  onAnnounce: (msg: string) => void;
}

type ExportFormatTab = 'json' | 'css' | 'css-config' | 'ts';

export function ImportExportPanel({ theme, onImportTheme, onAnnounce }: ImportExportPanelProps) {
  const [formatTab, setFormatTab] = useState<ExportFormatTab>('json');
  const [copied, setCopied] = useState(false);
  const [importDraft, setImportDraft] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importMeta, setImportMeta] = useState<{
    migratedFrom?: string;
    validation: ThemeValidationResult;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const exportContent =
    formatTab === 'json'
      ? exportThemeJson(theme)
      : formatTab === 'css'
        ? serializeThemeToCss(theme)
        : formatTab === 'css-config'
          ? exportThemeCssConfig(theme)
          : exportThemeTypeScript(theme);

  const exportFilename =
    formatTab === 'json'
      ? `${theme.id}.theme.json`
      : formatTab === 'ts'
        ? `${theme.id}.theme.ts`
        : `${theme.id}.theme.css`;

  const handleCopy = async () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(exportContent);
      setCopied(true);
      onAnnounce(`Copied ${formatTab.toUpperCase()} export to clipboard.`);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([exportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = exportFilename;
    link.click();
    URL.revokeObjectURL(url);
    onAnnounce(`Downloaded ${exportFilename}.`);
  };

  const runImport = (rawText: string) => {
    try {
      const result = importThemeJsonDetailed(rawText);
      setImportError(null);
      setImportMeta({ migratedFrom: result.migratedFrom, validation: result.validation });
      onImportTheme(result.theme);
      onAnnounce(`Imported theme ${result.theme.label}.`);
    } catch (err) {
      setImportMeta(null);
      setImportError(err instanceof Error ? err.message : 'Invalid theme payload.');
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setImportDraft(text);
      runImport(text);
    };
    reader.readAsText(file);
  };

  return (
    <Stack gap="lg">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Export Production Theme Bundle</CardTitle>
              <CardDescription>
                Copy or download validated Theme JSON v2, CSS Custom Properties, or TypeScript
                config.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'json', label: 'JSON v2' },
                  { id: 'css', label: 'CSS Rules' },
                  { id: 'css-config', label: 'Full CSS Config' },
                  { id: 'ts', label: 'TypeScript' },
                ] as const
              ).map((t) => (
                <Button
                  key={t.id}
                  size="sm"
                  variant={formatTab === t.id ? 'solid' : 'outline'}
                  onClick={() => setFormatTab(t.id)}
                >
                  {t.label}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Stack gap="sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Code>{exportFilename}</Code>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={handleCopy}>
                  {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                  <span className="whitespace-nowrap">{copied ? 'Copied' : 'Copy Code'}</span>
                </Button>
                <Button size="sm" variant="solid" onClick={handleDownload}>
                  Download File
                </Button>
              </div>
            </div>
            <pre className="m-0 max-h-72 overflow-auto rounded-[var(--ts-radius-control)] border border-border-subtle bg-canvas p-3.5 font-mono text-xs leading-relaxed text-ink-secondary">
              {exportContent}
            </pre>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Schema-Validated Import &amp; v1 Migration</CardTitle>
              <CardDescription>
                Paste or upload a Tessera theme JSON file. Validates schema v2, blocks unsafe CSS,
                and automatically migrates v1 definitions.
              </CardDescription>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="sr-only"
                aria-label="Upload theme JSON file"
                onChange={handleFileUpload}
              />
              <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>
                <UploadIcon size={14} />
                <span className="whitespace-nowrap">Upload JSON File</span>
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Stack gap="md">
            <textarea
              aria-label="Theme JSON import input"
              className="min-h-40 w-full resize-y rounded-[var(--ts-radius-control)] border border-border-default bg-canvas p-3 font-mono text-xs leading-relaxed text-ink-primary"
              placeholder='Paste JSON v1/v2 theme payload here or click "Load Active JSON"...'
              value={importDraft}
              onChange={(e) => setImportDraft(e.target.value)}
            />
            {importError && (
              <Alert tone="danger">
                <AlertTitle>Schema Validation Failed</AlertTitle>
                <AlertDescription>{importError}</AlertDescription>
              </Alert>
            )}
            {importMeta && (
              <Alert tone={importMeta.validation.warnings.length > 0 ? 'warning' : 'success'}>
                <AlertTitle>
                  {importMeta.migratedFrom
                    ? `Imported & migrated from v${importMeta.migratedFrom} to v2.0.0`
                    : 'Theme validated and imported cleanly'}
                </AlertTitle>
                <AlertDescription>
                  {importMeta.validation.warnings.length > 0
                    ? importMeta.validation.warnings[0]
                    : 'All schema checks and contrast pairs verified.'}
                </AlertDescription>
              </Alert>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="solid" onClick={() => runImport(importDraft)}>
                Validate &amp; Apply Theme
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setImportDraft(exportThemeJson(theme))}
              >
                Load Active JSON
              </Button>
            </div>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
