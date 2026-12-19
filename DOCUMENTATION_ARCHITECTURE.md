# Documentation Architecture — Tessera UI

---

## 1. System Topology

The Tessera UI documentation portal is powered by two complementary data pipelines feeding a shared React 19 UI consumed by both the root preview app (`src/App.tsx`) and the dedicated `@tessera-ui/docs` workspace (`apps/docs/`):

```
packages/*/src/** + package.json ──┐
                                   ├─► tooling/generate-docs-data.mjs
registry/index.json + latest.json ─┤       │
src/docs/previewRegistry.tsx ──────┘       ▼
                                   src/generated/*.json
                                     ├── api-reference.json (15 pkgs, 1,083 symbols, 2,943 props)
                                     ├── registry-docs.json (113 entries, TS/JS snippets, deps)
                                     └── docs-coverage.json (honest completeness metrics)
                                           │
                                           ▼
                                   src/docs/data.ts (typed lookups & indexes)
                                           │
        ┌──────────────┬───────────────┬───┴──────────┬───────────────────┐
        ▼              ▼               ▼              ▼                   ▼
  OverviewView     GuidesView    ComponentsDocs  PlaygroundEngine   Ecosystem Views
  (Home + live    (15 setup &    (113 catalog   (79 presets +      (API Reference,
   previews)      migrations)     entries)       AST JSX sandbox)   Registry, Studios)
```

---

## 2. Navigation & Information Architecture

Top navigation bar (`src/App.tsx`) follows a strict 1-row 3-zone hierarchy:

1. **Zone 1 (Brand)**: `Tessera UI` geometric emblem and mobile drawer button.
2. **Zone 2 (Primary Navigation)**:
   - `Overview` — Ecosystem introduction, package-manager quickstart, live interactive component/theme/motion showcase, and architecture cards.
   - `Guides` — Left sidebar grouped by topic covering 15 sequential guides + Next/Previous footers.
   - `Components` — Searchable & category-grouped sidebar over all 113 registry entries, props tables, TS/JS examples, installation commands, accessibility notes, and Coverage Audit drawer.
   - `Playground` — Full-width live preview workbench, responsive viewport presets, theme/scheme switching, prop controls, and editable JSX panel.
   - `Ecosystem` — Sub-navigation bar switching cleanly between:
     - `API Reference` (`ApiReferenceView.tsx`)
     - `Registry (113)` (`RegistryExplorerView.tsx`)
     - `Theme Studio` (`src/components/ThemeStudio.tsx`)
     - `Motion Playground` (`src/components/MotionPlayground.tsx`)
     - `Motion Catalog` (`src/components/MotionCatalog.tsx`)
3. **Zone 3 (Utilities)**: `Search ⌘K` button (opens `SearchDialog.tsx`) and global Light/Dark mode toggle.

Deep-linking via URL hash routes (`#overview`, `#guides/<id>`, `#components/<id>`, `#playground/<id>`, `#api`, `#registry`, `#theme-studio`, `#motion-studio`, `#motion-catalog`) updates cleanly without full-page reloads.

---

## 3. Shared Workspace Reuse (`@tessera-ui/docs`)

`apps/docs/vite.config.ts` and `apps/docs/tsconfig.json` alias directly to the workspace `@tessera-ui/*` packages and render the same root `src/App.tsx` documentation portal inside `apps/docs/src/App.tsx`. Both root `npm run build` and `npm run build --workspace=@tessera-ui/docs` build cleanly in production.
