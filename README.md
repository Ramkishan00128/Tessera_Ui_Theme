# Tessera UI

**Architectural primitives, tactile CSS-first motion, and deterministic OKLCH theming for modern React.**

Tessera UI is a modular React UI ecosystem designed for teams who refuse to compromise between code ownership, accessibility rigor, bundle performance, and motion craft.

## Packages

| Package | Responsibility |
| :--- | :--- |
| `@tessera-ui/tokens` | W3C DTCG tokens, OKLCH math, WCAG contrast validators, and CSS/Tailwind generators |
| `@tessera-ui/themes` | Curated CSS-first themes (`architect`, `editorial`, `midnight`, `high-contrast`) & SSR init scripts |
| `@tessera-ui/utils` | Zero-bloat utilities (`cx`, `tv`, `composeRefs`, `mergeProps`, `clamp`, `invariant`) |
| `@tessera-ui/hooks` | Accessible React hooks (`useControllableState`, `useReducedMotion`, `useMediaQuery`, `useId`) |
| `@tessera-ui/icons` | `IconProvider` adapter and crisp geometric architectural SVG primitives |
| `@tessera-ui/core` | Ecosystem configuration context, density scaling, and diagnostic contracts |
| `@tessera-ui/primitives` | Headless WAI-ARIA primitives (`Slot`, `Portal`, `Presence`, `FocusScope`, `DismissableLayer`, `RovingFocusGroup`) |
| `@tessera-ui/motion` | Progressive 3-tier motion engine (CSS `@starting-style` + `linear()` springs, optional `./framer` adapter) |
| `@tessera-ui/components` | Dual-mode styled components (Tailwind v4 + standalone CSS layers) |
| `@tessera-ui/registry-schema` | Strict Zod v2.0.0 schemas, SHA-256 verification, and security guards |
| `@tessera-ui/dependency-resolver` | SemVer solver, topological DAG resolver, and dependency tree inspector |
| `@tessera-ui/project-detector` | Auto-detection for React, Vite, Next.js App/Pages, TS/JS, Tailwind v3/v4, and aliases |
| `@tessera-ui/registry` | Static `/registry/` builder, SHA-256 verified loader, and catalog search |
| `@tessera-ui/installer` | 18-step transactional installer with ESBuild TS->JS transform, CSS wiring, and rollback |
| `@tessera-ui/cli` | Commander.js `tessera-ui` CLI (`init`, `add`, `search`, `info`, `list`, `inspect`, `doctor`, `update`, `validate`, `migrate`) |

## Workspace Commands

```bash
# Install all workspace dependencies
npm install

# Build all packages & apps in topological order
npm run build:all

# Regenerate static /registry/ catalog
npm run build:registry

# Regenerate AST & registry documentation JSON (src/generated/)
npm run build:docs-data

# Run full verification (build, registry, typecheck, lint, format check, test, publint)
npm run verify

# Run packaging, bundle budget, SemVer, and tarball release dry-run checks
npm run release:dry-run

# Run unit, integration, visual, accessibility, packaging, and tarball acceptance tests
npm run test

# Start the root documentation/preview app (port 3000)
npm run dev
```

## Documentation

- Architecture & Phase 8 Registry/CLI: `PRODUCT_VISION.md`, `TECHNICAL_ARCHITECTURE.md`, `REGISTRY_ARCHITECTURE.md`, `COMPONENT_METADATA_SCHEMA.md`, `INSTALLATION_ENGINE.md`, `CLI_USER_GUIDE.md`, `COMPONENT_INSTALLATION_GUIDE.md`
- Phase 9 NPM Distribution & Release Engineering: `PACKAGE_ARCHITECTURE.md`, `PACKAGE_DEPENDENCY_GRAPH.md`, `PACKAGE_EXPORT_REFERENCE.md`, `BUNDLE_SIZE_REPORT.md`, `REACT_COMPATIBILITY_REPORT.md`, `SSR_COMPATIBILITY_REPORT.md`, `NPM_PUBLISHING_GUIDE.md`, `RELEASE_AUTOMATION_GUIDE.md`, `PACKAGE_SECURITY_REPORT.md`, `VERSIONING_POLICY.md`, `MIGRATION_GUIDE.md`, `PHASE_9_VERIFICATION_REPORT.md`
- Phase 10 Documentation Portal & Playground: `DOCUMENTATION_ARCHITECTURE.md`, `DOCUMENTATION_COVERAGE_REPORT.md`, `COMPONENT_DOCUMENTATION_AUDIT.md`, `PLAYGROUND_ARCHITECTURE.md`, `CODE_EDITOR_SECURITY_REPORT.md`, `THEME_STUDIO_INTEGRATION.md`, `MOTION_PLAYGROUND_REPORT.md`, `REGISTRY_EXPLORER_REPORT.md`, `DOCUMENTATION_ACCESSIBILITY_REPORT.md`, `DOCUMENTATION_DEPLOYMENT_GUIDE.md`, `PHASE_10_VERIFICATION_REPORT.md`

## License

Apache-2.0 — see [LICENSE](./LICENSE).
