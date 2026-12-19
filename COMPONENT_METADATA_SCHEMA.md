# Component Metadata Schema (`v2.0.0`)

Defined and enforced by `@tessera-ui/registry-schema` (`packages/registry-schema/src/schemas.ts`).

## 1. Categories & Item Types

- **12 Canonical Categories (`RegistryCategorySchema`)**:
  `core`, `forms`, `navigation`, `feedback`, `layout`, `data-display`, `data-visualization`, `advanced-interactions`, `signature-animations`, `dashboard-components`, `themes`, `blocks`.
  Legacy v1 categories (`actions`, `display`, `surfaces`, `overlays`, `data`, `kinetic`) are mapped deterministically via `mapLegacyCategory()`.
- **8 Item Types (`RegistryItemTypeSchema`)**:
  `ui-component`, `hook`, `utility`, `primitive`, `theme`, `animation`, `block`, `preset`.
- **Release Channels (`RegistryChannelSchema`)**:
  `stable`, `beta`, `experimental`.

## 2. Manifest Fields (`RegistryItemManifestSchema`)

| Field | Type / Rule | Purpose |
| :--- | :--- | :--- |
| `schemaVersion` | Literal `'2.0.0'` | Enables schema evolution and v1->v2 migration |
| `id` | `^[a-z0-9][a-z0-9-]{0,63}$` | Canonical kebab-case identifier |
| `name`, `description` | Non-empty strings | Human-readable display metadata |
| `category`, `type` | Strict enums | Catalog classification & target folder routing |
| `version`, `channel` | SemVer 2.0.0 + channel | Version pinning (`button@1.0.0`) & prerelease isolation |
| `aliases`, `tags`, `exports` | `string[]` | Ergonomic lookups (`animated-card` -> `spotlight-card`) & API exports |
| `files` | `RegistryFileManifest[]` | Source `path`, `target`, `type`, `content`, `sha256` (64-hex), `size`, `executable: false` |
| `dependencies` | `string[]` | Internal registry item IDs or SemVer constraints |
| `externalDependencies` | `Record<string, string>` | Required npm packages (`@floating-ui/dom`, `motion`, etc.) |
| `peerDependencies` | `Record<string, string>` | Peer expectations (`react`, `react-dom`) |
| `optionalDependencies` | `Record<string, string>` | Optional integrations (`react-hook-form`, `zod`) |
| `requiredUtilities`, `requiredCss`, `requiredTokens`, `requiredThemes`, `requiredAnimations`, `requiredIcons` | `string[]` | Cross-cutting runtime & styling asset requirements |
| `compatibility` | Object | `react`, `nextjs`, `vite`, `rscSafe`, `typescriptRequired`, `tailwindModes` |
| `deprecation` | Optional object | `deprecated`, `message`, `replacement`, `removeIn` |
| `checksum` | 64-hex SHA-256 | Canonical manifest integrity digest |
