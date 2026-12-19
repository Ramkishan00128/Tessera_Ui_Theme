# Registry Versioning & Migration Policy

## 1. Version Resolution

`@tessera-ui/dependency-resolver` implements full SemVer 2.0.0 parsing, comparison, and range evaluation (`1.0.0`, `^1.0.0`, `~1.0.0`, `>=1.0.0 <2.0.0`, `a || b`, and prerelease qualifiers).

- **Latest Stable Default**: Running `tessera-ui add button` resolves the highest `stable` release unless a prerelease or explicit `@version` is requested.
- **Explicit Version Pinning**: `tessera-ui add button@0.9.0` installs the pinned manifest cleanly while surfacing deprecation warnings when `deprecation.deprecated === true`.
- **Release Channels**:
  - `stable`: Production-ready releases (`1.0.0`).
  - `beta`: Preview candidates (`1.1.0-beta.1`) accessible via `--channel beta` or explicit specifier.
  - `experimental`: Early-access items accessible via `--channel experimental`.

## 2. Schema Evolution & V1 -> V2 Migration

- `migrateV1ItemToV2()` upgrades legacy `1.0` registry items (`actions`, `display`, `surfaces`, `overlays`, `data`, `kinetic`) to `2.0.0` categories and computes canonical checksums.
- `migrateV1ConfigToV2()` upgrades legacy `tessera.json` configurations into `tessera.config.json` (`schemaVersion: "2.0.0"`), preserving existing aliases, themes, styling mode, and motion preferences.
- `tessera-ui update` reads installed component versions from `.tessera/lock.json` and upgrades cleanly to the latest compatible registry release with full rollback safety.
