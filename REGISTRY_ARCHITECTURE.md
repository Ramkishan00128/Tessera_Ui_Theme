# Tessera UI Registry Architecture

## 1. Modular Package Boundaries

Phase 8 separates registry concerns into dedicated, independently testable workspace packages while preserving full backwards compatibility with v1 contracts:

| Package | Responsibility |
| :--- | :--- |
| `@tessera-ui/registry-schema` | Zod v2.0.0 manifest/index/config/lockfile schemas, security guards, SHA-256 verification, and v1-to-v2 migration |
| `@tessera-ui/dependency-resolver` | SemVer parser/range solver, topological DAG ordering, cycle/conflict detection, and tree formatting (`inspect`) |
| `@tessera-ui/project-detector` | Auto-detection for React, Vite, Next.js App/Pages Router, TS/JS, Tailwind v3/v4, CSS entry points, aliases, and package managers |
| `@tessera-ui/registry` | Catalog builder reading real `@tessera-ui/*` sources, static `/registry` emitter, verified disk loader, search, and alias lookup |
| `@tessera-ui/installer` | 18-step transactional installation engine with ESBuild TS-to-JS conversion, import rewriting, CSS wiring, conflict resolution, and rollback |
| `@tessera-ui/cli` | Commander.js `tessera-ui` (`tessera`) binary exposing `init`, `add`, `search`, `info`, `list`, `inspect`, `doctor`, `update`, and `validate` |

## 2. Static Registry Directory Layout (`/registry/`)

Generated deterministically via `npm run build:registry`:

```text
registry/
├── index.json                     # Versioned catalog index, category counts, presets, aliasMap
├── schemas/
│   └── registry-item.schema.json  # JSON Schema descriptor for v2.0.0 manifests
├── presets/
│   ├── starter-core.json
│   ├── saas-dashboard.json
│   └── marketing-signature.json
├── components/<id>/
│   ├── 1.0.0.json                 # Full signed manifest + embedded source files + SHA-256
│   ├── latest.json
│   └── [0.9.0.json | 1.1.0-beta.1.json]
├── animations/<id>/               # Motion provider, presets, springs, scroll/effects modules
├── themes/<theme-id>/             # 17 built-in themes (CSS, JSON v2.0.0, TypeScript exports)
└── blocks/<block-id>/             # Multi-component blocks (auth-card, analytics-bento)
```

## 3. Independence From Docs & Runtime Apps

- `@tessera-ui/cli` and `@tessera-ui/registry` never import `apps/docs`, `apps/playground`, or `apps/studio`.
- The CLI works identically inside the monorepo or against any standalone external repository using the static `/registry/` artifacts.
