# Contributing to Tessera UI

Thank you for contributing to Tessera UI. This repository is a strict TypeScript + pnpm + Turborepo monorepo.

## Prerequisites

- **Node.js** `>= 22.0.0`
- **pnpm** `>= 10.0.0` (bundled locally via `devDependencies` or enabled via `corepack enable`)

## Development Workflow

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Build packages in dependency order:
   ```bash
   pnpm build
   ```
3. Run tests across packages and integration suites:
   ```bash
   pnpm test
   ```
4. Verify types, linting, formatting, and package exports before opening a PR:
   ```bash
   pnpm verify
   ```

## Architectural Rules

- **Respect Package Boundaries:** Never introduce circular dependencies across `packages/*`.
- **Accessibility First:** Interactive components must build on `@tessera-ui/primitives` and pass `vitest-axe` with zero violations.
- **No Mandatory Tailwind or Motion Lock-in:** Components must work in both Tailwind CSS and standalone CSS environments, and function cleanly without a JS animation library installed.
- **Changesets:** Include a changeset (`pnpm changeset`) for any user-facing change to publishable packages.
