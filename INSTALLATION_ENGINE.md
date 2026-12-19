# Installation Engine (`@tessera-ui/installer`)

The Tessera UI installer executes an atomic, rollback-safe 18-stage pipeline for installing components, primitives, utilities, themes, animations, and blocks into external React, Vite, and Next.js projects.

## 1. Pipeline Stages

1. **Resolve Registry Source**: Locate static `/registry/index.json` or validate configured registry location via `assertTrustedRegistryUrl()`.
2. **Normalize Specifiers & Aliases**: Map aliases (`animated-card` -> `spotlight-card`, `animated-button` -> `magnetic-button`, `midnight` -> `theme-midnight`) and parse `@version` constraints.
3. **Verify Manifest & File Checksums**: Validate every manifest against `RegistryItemManifestSchema` and verify 64-hex SHA-256 hashes on every source file.
4. **Static Security Scan**: Scan embedded template sources via `scanSourceForUnsafePatterns()` to ensure zero execution vectors.
5. **Resolve Dependency DAG**: Topologically sort transitive internal dependencies via `resolveDependencyGraph()`, detect cycles, and deduplicate shared nodes.
6. **Detect Project Environment**: Inspect `package.json`, lockfiles, `tsconfig.json`/`jsconfig.json`, `next.config.*`, `vite.config.*`, `tailwind.config.*`, and CSS entrypoints.
7. **Load / Derive Project Config**: Read `tessera.config.json` (or migrate legacy `tessera.json`).
8. **Compatibility Check**: Verify styling mode (`tailwind-v4`, `tailwind-v3`, `css-standalone`) and flag deprecation or compatibility warnings.
9. **Resolve Target Paths & Transform Sources**: Rewrite `@tessera-ui/*` imports to project-relative paths (in `copy-source` mode), rewrite cross-component `.tsx`/`.ts` imports to extensionless relative paths, strip `@tessera-ui/themes` imports on standalone theme TS exports, and transpile `.ts`/`.tsx` -> `.js`/`.jsx` via `esbuild` (`jsx: 'preserve'`) for JavaScript projects.
10. **Conflict Analysis**: Compare transformed output against disk files and apply the active `ConflictStrategy` (`overwrite`, `skip`, `merge`, `rename`, `abort`).
11. **Dry-Run Gate**: If `--dry-run` is active, return the complete `InstallationPlan` and exit with zero disk writes.
12. **Snapshot Backup**: Record in-memory backups (`null` for new files, prior UTF-8 content for existing files) for every path touched.
13. **Ensure Config File**: Write `tessera.config.json` if missing.
14. **Install Missing NPM Dependencies**: Validate package names via `assertSafePackageName()` and run the detected package manager (`npm`, `pnpm`, `yarn`, or `bun`) with `execFileSync` (no shell interpolation).
15. **Write & Verify Source Files**: Enforce `assertSafeFileConfinement()` before writing each file and re-verify SHA-256 post-write.
16. **Wire CSS Entrypoint**: Insert `@import` statements for `tessera-tokens.css`, `tessera-motion.css`, `tessera-components.css`, and installed theme stylesheets idempotently while respecting Tailwind v4 (`@import "tailwindcss";`) and Tailwind v3 (`@tailwind base;`) ordering rules.
17. **Update Active Theme & Lockfile**: Persist active theme to `tessera.config.json` and commit per-file SHA-256 checksums to `.tessera/lock.json`.
18. **Transactional Rollback on Error**: Any exception in steps 13–17 restores all backups and deletes newly created files automatically (`rolledBack: true`).
