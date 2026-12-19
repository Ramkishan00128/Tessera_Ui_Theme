# Release Automation Guide — Tessera UI

Tessera UI automates continuous verification, dependency security updates, versioning, and npm publishing with provenance across GitHub Actions and Changesets.

---

## 1. Workflows & Configuration Files

| File | Purpose |
| :--- | :--- |
| `.changeset/config.json` | Configures Changesets with `access: "public"`, `baseBranch: "main"`, `updateInternalDependencies: "patch"`, all **15 public packages** in `linked`, and internal apps/tooling (`docs`, `playground`, `studio`, `eslint-config`, `example-*`) in `ignore`. |
| `.github/workflows/ci.yml` | Runs on PRs and pushes to `main`: conditional `npm ci` (or `npm install --no-audit --no-fund` when `package-lock.json` is absent), `build:all`, `build:registry`, `build:docs-data`, `npm run build` (plus `dist/index.html` CSP, `dist/_headers`, and `dist/health.json` assertions), `typecheck`, `lint:code`, `format:check`, `publint`, `check:versions`, `check:bundles`, `check:tarballs`, `npm run test` (including Phase 11 security and `.tgz` tarball acceptance suites), and `npm audit --omit=dev --audit-level=high`. |
| `.github/workflows/release.yml` | Runs on pushes to `main` (or manual dispatch) with `contents: write`, `pull-requests: write`, and `id-token: write`. Re-runs full Phase 11 verification gates (`build:all`, `build:registry`, `build:docs-data`, `npm run build`, `verify`, `release:dry-run`) before `changesets/action@v1` creates release PRs or runs `npx changeset publish` with `NPM_CONFIG_PROVENANCE: 'true'`. |
| `.github/dependabot.yml` | Schedules weekly Monday updates for `npm` dependencies and `github-actions` workflows. |
| `tooling/release-checks.mjs` | Local & CI verification script powering `npm run check:versions`, `npm run check:bundles`, `npm run check:tarballs`, and `npm run release:dry-run`. |

---

## 2. Release Cadence & Provenance

- All `packages/*/package.json` manifests include `"publishConfig": { "access": "public", "provenance": true }` and explicit `"repository.directory"` fields so npm provenance attestations verify the exact source commit and workflow file.
- Release workflows never embed tokens in code; authentication relies exclusively on GitHub OIDC (`id-token: write`) or the repository `NPM_TOKEN` / `GITHUB_TOKEN` secrets at runtime.
