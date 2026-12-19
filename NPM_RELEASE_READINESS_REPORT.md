# npm Release Readiness Report — Tessera UI

> **Publication Boundary:** **Zero packages have been published to npm (`https://registry.npmjs.org`)** and no public git tags or GitHub releases have been created. All readiness checks ran against local builds and packed `.tgz` tarballs.

---

## 1. Release Verification Matrix (**Verified Locally**)

| Criterion | Status | Evidence |
| :--- | :--- | :--- |
| **Package Export Maps & Declarations (`publint`)** | **Verified** | All 15 `@tessera-ui/*` packages emit valid `.mjs`, `.d.mts`, and `.mjs.map` files; `publint` exits 0 (`15/15`). |
| **SemVer Matrix & Internal Dependency Ranges** | **Verified** | `npm run check:versions` confirms valid SemVer (`v0.1.0` core packages, `v1.0.0` CLI) with zero `workspace:*` or `*` ranges remaining inside published manifests. |
| **Tarball Leak & Completeness Inspection** | **Verified** | `npm run check:tarballs` confirms `package.json`, `README.md`, `dist/*`, `registry/index.json` (on `@tessera-ui/registry`), and zero leaked `src/`, `tests/`, `.env`, or `tsdown.config` files across all 15 packages. |
| **Isolated Real `.tgz` Consumer Verification** | **Verified** | `tests/acceptance/phase11-tarball-frameworks.test.ts` + `npm-tarballs.test.ts` pack real `.tgz` archives via `npm pack`, extract into isolated `node_modules` without workspace symlinks, and verify TypeScript, plain JS, SSR, Tailwind v4, and RSC token safety. |
| **Changesets Configuration** | **Verified** | `.changeset/config.json` covers all 15 public packages in `linked` with `access: "public"` and ignores internal apps/examples (`release:dry-run` green). |
| **OIDC Provenance & Release Workflow Config** | **Verified (config) / Not verified (live run)** | `.github/workflows/release.yml` sets `id-token: write`, `NPM_CONFIG_PROVENANCE: 'true'`, and `"publishConfig": { "access": "public", "provenance": true }`; live npm publish awaits maintainer approval after Phase 11. |
