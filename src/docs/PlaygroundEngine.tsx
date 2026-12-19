import { useMemo, useState, type ReactNode } from 'react';
import { TesseraProvider } from '@tessera-ui/core';
import { CheckIcon, CopyIcon, MoonIcon, RefreshIcon, SunIcon } from '@tessera-ui/icons';
import { ALL_BUILTIN_THEMES, getThemeInlineStyleVars } from '@tessera-ui/themes';
import { cx } from '@tessera-ui/utils';
import { copyToClipboard } from './CodeBlock.tsx';
import { REGISTRY_BY_ID } from './registryData.ts';
import { PREVIEW_REGISTRY, type PreviewEntry } from './previewRegistry.tsx';
import { PreviewErrorBoundary, evaluateSafeJsx, highlightJsxLine } from './jsxSandbox.tsx';

export type ViewportPreset = 'desktop' | 'tablet' | 'mobile';
export type CanvasSurface = 'canvas' | 'elevated' | 'dots';

export interface PlaygroundEngineProps {
  componentId: string;
  initialViewMode?: 'split' | 'preview' | 'code';
  allowComponentSwitch?: boolean;
  onSelectComponent?: (componentId: string) => void;
}

const VIEWPORT_WIDTH: Record<ViewportPreset, string> = {
  desktop: '100%',
  tablet: '768px',
  mobile: '375px',
};

const PLAYGROUND_IDS = Object.keys(PREVIEW_REGISTRY).sort();
const BUILTIN_THEME_LIST = Object.values(ALL_BUILTIN_THEMES);

function getDefaultProps(entry?: PreviewEntry): Record<string, string | boolean> {
  const result: Record<string, string | boolean> = {};
  if (!entry) return result;
  for (const ctrl of entry.controls) {
    result[ctrl.key] = ctrl.defaultValue;
  }
  return result;
}

export function PlaygroundEngine(props: PlaygroundEngineProps) {
  return <PlaygroundEngineInner key={props.componentId} {...props} />;
}

function PlaygroundEngineInner({
  componentId,
  initialViewMode = 'split',
  allowComponentSwitch = false,
  onSelectComponent,
}: PlaygroundEngineProps) {
  const entry = PREVIEW_REGISTRY[componentId];
  const registryItem = REGISTRY_BY_ID.get(componentId);

  const [propValues, setPropValues] = useState<Record<string, string | boolean>>(() =>
    getDefaultProps(entry),
  );
  const [codeSource, setCodeSource] = useState<string>(() =>
    entry
      ? entry.buildCode(getDefaultProps(entry))
      : `<Alert tone="info"><AlertTitle>${registryItem?.name ?? componentId}</AlertTitle><AlertDescription>${registryItem?.description ?? ''}</AlertDescription></Alert>`,
  );
  const [useEditedCode, setUseEditedCode] = useState(false);

  const [viewport, setViewport] = useState<ViewportPreset>('desktop');
  const [previewScheme, setPreviewScheme] = useState<'light' | 'dark'>('light');
  const [previewThemeId, setPreviewThemeId] = useState<string>('modern-light');
  const [canvasSurface, setCanvasSurface] = useState<CanvasSurface>('canvas');
  const [viewMode, setViewMode] = useState<'split' | 'preview' | 'code'>(initialViewMode);

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedCli, setCopiedCli] = useState(false);

  const handlePropChange = (key: string, value: string | boolean) => {
    const next = { ...propValues, [key]: value };
    setPropValues(next);
    setUseEditedCode(false);
    if (entry) {
      setCodeSource(entry.buildCode(next));
    }
  };

  const handleReset = () => {
    const nextDefaults = getDefaultProps(entry);
    setPropValues(nextDefaults);
    setUseEditedCode(false);
    setViewport('desktop');
    setPreviewThemeId('modern-light');
    setPreviewScheme('light');
    setCanvasSurface('canvas');
    if (entry) {
      setCodeSource(entry.buildCode(nextDefaults));
    }
  };

  const handleCopyCode = async () => {
    if (await copyToClipboard(codeSource)) {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  const handleCopyCli = async () => {
    const cmd = registryItem?.installCommands.cli.npm ?? `npx tessera-ui add ${componentId}`;
    if (await copyToClipboard(cmd)) {
      setCopiedCli(true);
      window.setTimeout(() => setCopiedCli(false), 1800);
    }
  };

  const activeThemeDef = ALL_BUILTIN_THEMES[previewThemeId] ?? ALL_BUILTIN_THEMES['modern-light']!;
  const scopedVars = useMemo(
    () => getThemeInlineStyleVars(activeThemeDef, previewScheme),
    [activeThemeDef, previewScheme],
  );

  const jsxOutcome = useMemo(
    () => (useEditedCode ? evaluateSafeJsx(codeSource) : null),
    [useEditedCode, codeSource],
  );

  let renderedNode: ReactNode;
  if (useEditedCode && jsxOutcome) {
    renderedNode = jsxOutcome.ok ? jsxOutcome.element : null;
  } else if (entry) {
    renderedNode = entry.render(propValues);
  } else {
    renderedNode = (
      <div className="max-w-md rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)] p-4 text-sm text-[var(--ts-ink-secondary)]">
        No dedicated prop preset is registered for <span className="font-mono">{componentId}</span>{' '}
        yet; edit JSX in the code panel or pick a component from the switcher.
      </div>
    );
  }

  const lines = codeSource.split('\n');

  return (
    <section
      aria-label="Interactive component playground"
      className="overflow-hidden rounded-[var(--ts-radius-lg)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)]"
    >
      {/* Top Playground Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ts-border-subtle)] bg-[var(--ts-bg-elevated)] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {allowComponentSwitch && onSelectComponent && (
            <label className="flex items-center gap-2 text-xs text-[var(--ts-ink-muted)]">
              <span>Component</span>
              <select
                aria-label="Playground component"
                value={componentId}
                onChange={(e) => onSelectComponent(e.target.value)}
                className="rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-default)] bg-[var(--ts-bg-surface)] px-2 py-1 text-xs font-medium text-[var(--ts-ink-primary)]"
              >
                {PLAYGROUND_IDS.map((id) => (
                  <option key={id} value={id}>
                    {REGISTRY_BY_ID.get(id)?.name ?? id}
                  </option>
                ))}
              </select>
            </label>
          )}

          {/* Responsive Viewport Switcher */}
          <div
            role="group"
            aria-label="Viewport size"
            className="flex items-center rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] p-0.5 text-xs"
          >
            {(
              [
                ['desktop', 'Desktop (100%)', 'Desktop'],
                ['tablet', 'Tablet (768px)', 'Tablet'],
                ['mobile', 'Mobile (375px)', 'Mobile'],
              ] as const
            ).map(([id, label, shortLabel]) => (
              <button
                key={id}
                type="button"
                aria-label={label}
                aria-pressed={viewport === id}
                onClick={() => setViewport(id)}
                className={cx(
                  'rounded-[var(--ts-radius-xs)] px-2 py-1 transition-colors',
                  viewport === id
                    ? 'bg-[var(--ts-accent-soft)] font-medium text-[var(--ts-ink-primary)]'
                    : 'text-[var(--ts-ink-muted)] hover:text-[var(--ts-ink-primary)]',
                )}
              >
                {shortLabel}
              </button>
            ))}
          </div>

          {/* Scoped Theme Selector */}
          <label className="flex items-center gap-1.5 text-xs text-[var(--ts-ink-muted)]">
            <span className="sr-only">Preview Theme</span>
            <select
              aria-label="Preview theme"
              value={previewThemeId}
              onChange={(e) => setPreviewThemeId(e.target.value)}
              className="rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-default)] bg-[var(--ts-bg-surface)] px-2 py-1 text-xs text-[var(--ts-ink-primary)]"
            >
              {BUILTIN_THEME_LIST.map((t) => (
                <option key={t.id} value={t.id}>
                  Theme: {t.label}
                </option>
              ))}
            </select>
          </label>

          {/* Scoped Light / Dark Toggle */}
          <button
            type="button"
            aria-pressed={previewScheme === 'dark'}
            onClick={() => setPreviewScheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            className={cx(
              'inline-flex items-center gap-1 rounded-[var(--ts-radius-sm)] border px-2 py-1 text-xs transition-colors',
              previewScheme === 'dark'
                ? 'border-[var(--ts-accent-solid)] bg-[var(--ts-accent-soft)] font-medium text-[var(--ts-ink-primary)]'
                : 'border-[var(--ts-border-default)] bg-[var(--ts-bg-surface)] text-[var(--ts-ink-secondary)] hover:text-[var(--ts-ink-primary)]',
            )}
          >
            {previewScheme === 'dark' ? (
              <SunIcon size={13} aria-hidden="true" />
            ) : (
              <MoonIcon size={13} aria-hidden="true" />
            )}
            <span>Dark mode</span>
          </button>

          {/* Canvas Background Surface */}
          <select
            aria-label="Preview background surface"
            value={canvasSurface}
            onChange={(e) => setCanvasSurface(e.target.value as CanvasSurface)}
            className="rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-default)] bg-[var(--ts-bg-surface)] px-2 py-1 text-xs text-[var(--ts-ink-primary)]"
          >
            <option value="canvas">Bg: Canvas</option>
            <option value="elevated">Bg: Elevated</option>
            <option value="dots">Bg: Subtle Grid</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* View Mode Toggle */}
          <div
            role="group"
            aria-label="Playground panel view"
            className="flex items-center rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] p-0.5 text-xs"
          >
            {(['split', 'preview', 'code'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={viewMode === mode}
                onClick={() => setViewMode(mode)}
                className={cx(
                  'rounded-[var(--ts-radius-xs)] px-2 py-1 capitalize transition-colors',
                  viewMode === mode
                    ? 'bg-[var(--ts-accent-soft)] font-medium text-[var(--ts-ink-primary)]'
                    : 'text-[var(--ts-ink-muted)] hover:text-[var(--ts-ink-primary)]',
                )}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] px-2 py-1 text-xs text-[var(--ts-ink-secondary)] hover:text-[var(--ts-ink-primary)]"
          >
            <RefreshIcon size={12} />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1 rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] px-2 py-1 text-xs text-[var(--ts-ink-secondary)] hover:text-[var(--ts-ink-primary)]"
          >
            {copiedCode ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
            <span>{copiedCode ? 'Copied Code' : 'Copy Code'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyCli}
            className="inline-flex items-center gap-1 rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] px-2 py-1 text-xs text-[var(--ts-ink-secondary)] hover:text-[var(--ts-ink-primary)]"
          >
            {copiedCli ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
            <span>{copiedCli ? 'Copied CLI' : 'Copy CLI'}</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div
        className={cx(
          'grid grid-cols-1 divide-y divide-[var(--ts-border-subtle)]',
          viewMode === 'split' && entry?.controls.length
            ? 'xl:grid-cols-[minmax(0,1fr)_270px] xl:divide-x xl:divide-y-0'
            : '',
        )}
      >
        <div className="min-w-0">
          {/* Live Rendered Preview Stage */}
          {viewMode !== 'code' && (
            <div className="flex flex-col items-center justify-center border-b border-[var(--ts-border-subtle)] p-6">
              <div
                data-testid="playground-viewport-frame"
                style={{
                  width: VIEWPORT_WIDTH[viewport],
                  maxWidth: '100%',
                  backgroundImage:
                    canvasSurface === 'dots'
                      ? 'radial-gradient(var(--ts-border-default) 1px, transparent 1px)'
                      : undefined,
                  backgroundSize: canvasSurface === 'dots' ? '16px 16px' : undefined,
                }}
                className={cx(
                  'mx-auto overflow-x-auto rounded-[var(--ts-radius-md)] border border-[var(--ts-border-subtle)] transition-[width] duration-200',
                )}
              >
                <TesseraProvider
                  theme={activeThemeDef.id}
                  colorScheme={previewScheme}
                  tokens={scopedVars}
                  className={cx(
                    'flex min-h-[200px] items-center justify-center p-6 text-[var(--ts-ink-primary)]',
                    canvasSurface === 'elevated'
                      ? 'bg-[var(--ts-bg-elevated)]'
                      : 'bg-[var(--ts-bg-canvas)]',
                  )}
                >
                  <PreviewErrorBoundary resetKey={`${componentId}:${codeSource}:${previewThemeId}`}>
                    {useEditedCode && jsxOutcome && !jsxOutcome.ok ? (
                      <div
                        role="alert"
                        className="w-full max-w-lg rounded-[var(--ts-radius-md)] border border-[var(--ts-status-danger-border)] bg-[var(--ts-status-danger-bg)] p-3.5 text-xs text-[var(--ts-status-danger-ink)]"
                      >
                        <div className="font-semibold">
                          JSX Sandbox Error (Line {jsxOutcome.line}, Col {jsxOutcome.column})
                        </div>
                        <p className="mt-1 font-mono">{jsxOutcome.message}</p>
                      </div>
                    ) : (
                      renderedNode
                    )}
                  </PreviewErrorBoundary>
                </TesseraProvider>
              </div>
              <div className="mt-2 flex items-center gap-3 font-mono text-[11px] text-[var(--ts-ink-muted)] tabular-nums">
                <span>Viewport: {VIEWPORT_WIDTH[viewport]}</span>
                <span>·</span>
                <span>
                  Theme: {activeThemeDef.id} ({previewScheme})
                </span>
                {useEditedCode && (
                  <>
                    <span>·</span>
                    <span>Live JSX Edits Active</span>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Editable Syntax-Highlighted Safe JSX Code Sandbox */}
          {viewMode !== 'preview' && (
            <div className="bg-[var(--ts-bg-surface)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ts-border-subtle)] bg-[var(--ts-bg-elevated)] px-4 py-2 text-xs">
                <div className="flex items-center gap-2 font-mono text-[var(--ts-ink-muted)]">
                  <span>Live JSX Editor (Safe AST Sandbox)</span>
                  <span>·</span>
                  <span>No eval()</span>
                </div>
                {useEditedCode && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="font-medium text-[var(--ts-accent-ink)] hover:underline"
                  >
                    Sync back to prop controls
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 divide-y divide-[var(--ts-border-subtle)] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
                <div className="relative flex min-h-[170px]">
                  <div
                    aria-hidden="true"
                    className="select-none border-r border-[var(--ts-border-subtle)] bg-[var(--ts-bg-elevated)] px-2.5 py-3 text-right font-mono text-xs leading-6 text-[var(--ts-ink-muted)] tabular-nums"
                  >
                    {lines.map((_, i) => (
                      <div key={i}>{i + 1}</div>
                    ))}
                  </div>
                  <textarea
                    aria-label="Editable JSX playground source"
                    value={codeSource}
                    onChange={(e) => {
                      setCodeSource(e.target.value);
                      setUseEditedCode(true);
                    }}
                    spellCheck={false}
                    className="w-full resize-y bg-transparent p-3 font-mono text-[13px] leading-6 text-[var(--ts-ink-primary)] focus:outline-none"
                    rows={Math.max(5, Math.min(14, lines.length + 1))}
                  />
                </div>

                {/* Tokenized Syntax Highlight Readout */}
                <div
                  aria-label="Syntax-highlighted JSX preview"
                  className="overflow-x-auto bg-[var(--ts-bg-canvas)] p-3 font-mono text-[13px] leading-6"
                >
                  {lines.map((line, lineIdx) => (
                    <div key={lineIdx} className="whitespace-pre">
                      {line.length === 0 ? (
                        <span>&nbsp;</span>
                      ) : (
                        highlightJsxLine(line).map((seg, segIdx) => {
                          const colorClass =
                            seg.type === 'tag'
                              ? 'text-[var(--ts-accent-ink)] font-medium'
                              : seg.type === 'attr'
                                ? 'text-[var(--ts-status-info-ink)]'
                                : seg.type === 'string'
                                  ? 'text-[var(--ts-status-success-ink)]'
                                  : seg.type === 'number' || seg.type === 'keyword'
                                    ? 'text-[var(--ts-status-warning-ink)]'
                                    : seg.type === 'comment'
                                      ? 'text-[var(--ts-ink-muted)] italic'
                                      : 'text-[var(--ts-ink-primary)]';
                          return (
                            <span key={segIdx} className={colorClass}>
                              {seg.text}
                            </span>
                          );
                        })
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[var(--ts-border-subtle)] px-4 py-2 text-[11px] text-[var(--ts-ink-muted)]">
                Sandbox supports allowlisted Tessera components, icons, strings, numbers, booleans,
                JSON arrays/objects, and nested JSX fragments. Imperative callbacks and network
                calls are disabled client-side.
              </div>
            </div>
          )}
        </div>

        {/* Interactive Prop Controls Rail */}
        {viewMode !== 'code' && entry && entry.controls.length > 0 && (
          <aside aria-label="Component prop controls" className="bg-[var(--ts-bg-elevated)] p-4">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--ts-ink-muted)]">
              Interactive Controls
            </h3>
            <div className="space-y-3.5">
              {entry.controls.map((ctrl) => {
                const val = propValues[ctrl.key] ?? ctrl.defaultValue;
                if (ctrl.type === 'select') {
                  return (
                    <label key={ctrl.key} className="block">
                      <span className="mb-1 block font-mono text-xs text-[var(--ts-ink-secondary)]">
                        {ctrl.label}
                      </span>
                      <select
                        value={String(val)}
                        onChange={(e) => handlePropChange(ctrl.key, e.target.value)}
                        className="w-full rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-default)] bg-[var(--ts-bg-surface)] px-2.5 py-1.5 text-xs text-[var(--ts-ink-primary)]"
                      >
                        {ctrl.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </label>
                  );
                }
                if (ctrl.type === 'boolean') {
                  return (
                    <label
                      key={ctrl.key}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-subtle)] bg-[var(--ts-bg-surface)] px-2.5 py-1.5"
                    >
                      <span className="font-mono text-xs text-[var(--ts-ink-secondary)]">
                        {ctrl.label}
                      </span>
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        onChange={(e) => handlePropChange(ctrl.key, e.target.checked)}
                        className="h-4 w-4 accent-[var(--ts-accent-solid)]"
                      />
                    </label>
                  );
                }
                return (
                  <label key={ctrl.key} className="block">
                    <span className="mb-1 block font-mono text-xs text-[var(--ts-ink-secondary)]">
                      {ctrl.label}
                    </span>
                    <input
                      type="text"
                      value={String(val)}
                      onChange={(e) => handlePropChange(ctrl.key, e.target.value)}
                      className="w-full rounded-[var(--ts-radius-sm)] border border-[var(--ts-border-default)] bg-[var(--ts-bg-surface)] px-2.5 py-1.5 text-xs text-[var(--ts-ink-primary)]"
                    />
                  </label>
                );
              })}
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
