# Package Security Report — Tessera UI

---

## 1. Supply-Chain & Tarball Hygiene

Verified automatically across all 15 packages by `npm run check:tarballs` (`npm pack --dry-run --json`):

- **Minimal Published Surface**: Every package restricts `"files"` to `["dist", "README.md"]` (plus `"registry"` for `@tessera-ui/registry`).
- **Zero Source / Secret Leakage**: Verified zero `.env*`, `src/`, `tests/`, `tsdown.config.*`, `tsconfig.json`, `*.tsbuildinfo`, or `node_modules/` entries inside any of the 15 packed tarballs.
- **Export Target Parity**: Every `"exports"` subpath and `"bin"` entry in all 15 `package.json` files maps 1:1 to a file verified inside the packed tarball.

---

## 2. Provenance & Dependency Pinning

- **OIDC Provenance**: All 15 packages declare `"publishConfig": { "access": "public", "provenance": true }`, paired with `.github/workflows/release.yml` (`id-token: write`).
- **Explicit Internal SemVer Pinning**: Replaced all internal `"*"` references with explicit SemVer ranges (`"^0.1.0"`) enforced by `npm run check:versions`.
- **Automated Security Updates**: `.github/dependabot.yml` monitors `npm` and `github-actions` weekly, and `.github/workflows/ci.yml` gates on `npm audit --omit=dev --audit-level=high`.

---

## 3. CLI & Registry Installer Protections

- `@tessera-ui/registry-schema` and `@tessera-ui/installer` enforce:
  - SHA-256 manifest checksum verification prior to writing component files.
  - Strict path-confinement (`assertSafeFileConfinement`) blocking `..` directory traversal.
  - Package-name validation (`assertSafePackageName`) preventing shell injection during dependency installs.
  - URL allowlisting (`assertTrustedRegistryUrl`) requiring HTTPS (or explicit local filesystem directories).
  - Static source pattern scanning (`scanSourceForUnsafePatterns`) rejecting unsafe patterns before installation.
