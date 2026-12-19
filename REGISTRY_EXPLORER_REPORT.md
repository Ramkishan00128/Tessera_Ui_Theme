# Registry Explorer Report — Tessera UI

---

## 1. Overview (`src/docs/RegistryExplorerView.tsx`)

The **Registry (113)** view under `Ecosystem` exposes a filterable, developer-ready catalog browser directly driven by `src/generated/registry-docs.json` (generated from `registry/index.json` schema `v2.0.0` + individual `latest.json` manifests).

---

## 2. Capabilities

- **Category Filtering**: Filter tabs across `All (113)` and all **12** categories (`core`, `forms`, `navigation`, `feedback`, `layout`, `data-display`, `advanced-interactions`, `data-visualization`, `dashboard-components`, `signature-animations`, `themes`, `blocks`) with tabular item counts.
- **Full-Text Search**: Matches item `id`, display `name`, `description`, public `exports`, tags, and target package name.
- **Per-Item Dependency & Compatibility Cards**:
  - Category label, target package, version, release channel, and honesty completeness badge (`complete` | `partial` | `incomplete`).
  - Export symbols, Tailwind compatibility modes, RSC safety classification, internal registry dependency links, and external npm peer dependencies.
  - One-click **Copy CLI** command (`npx tessera-ui add <id>`) and deep links to **Docs** (`ComponentsDocsView`) and **Sandbox** (`PlaygroundEngine`) when an interactive preview is available.
