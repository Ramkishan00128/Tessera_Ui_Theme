# Versioning Policy — Tessera UI

Tessera UI follows **Semantic Versioning 2.0.0 (`MAJOR.MINOR.PATCH`)** managed via Changesets.

---

## 1. Release Channels & Package Versioning

- **Runtime & Registry Ecosystem (`0.1.0`)**: `@tessera-ui/utils`, `@tessera-ui/tokens`, `@tessera-ui/themes`, `@tessera-ui/icons`, `@tessera-ui/hooks`, `@tessera-ui/core`, `@tessera-ui/primitives`, `@tessera-ui/motion`, `@tessera-ui/components`, `@tessera-ui/registry-schema`, `@tessera-ui/dependency-resolver`, `@tessera-ui/project-detector`, `@tessera-ui/registry`, `@tessera-ui/installer`.
- **CLI Package (`1.0.0`)**: `@tessera-ui/cli` follows independent `1.x` SemVer synced with `CLI_VERSION`.
- **Linked Group**: All 15 public packages are linked in `.changeset/config.json` with `"updateInternalDependencies": "patch"`, ensuring coordinated minor/major bumps when shared contracts evolve while allowing independent patch releases.

---

## 2. Internal Compatibility Guarantees

- All internal `@tessera-ui/*` dependencies use caret SemVer ranges (`"^0.1.0"`), never `"*"` or `"workspace:*"`.
- `npm run check:versions` verifies that every internal `@tessera-ui/*` dependency range is satisfied by the workspace package version and that `TESSERA_VERSION` (`@tessera-ui/core`) and `CLI_VERSION` (`@tessera-ui/cli`) match their `package.json` versions.

---

## 3. Breaking Change & Deprecation Rules

- **PATCH (`0.1.x`)**: Bug fixes, accessibility improvements, CSS fixes, non-breaking docs/types updates.
- **MINOR (`0.x.0`)**: New components, new component variants/props, new themes, or backwards-compatible CLI commands.
- **MAJOR (`x.0.0`)**: Breaking prop renames, export subpath removals, or minimum React/Node engine bumps — always accompanied by an entry in `MIGRATION_GUIDE.md` and, where automatable, a `tessera-ui migrate` codemod.
- Deprecated APIs retain `@deprecated` JSDoc annotations for at least one minor release before removal.
