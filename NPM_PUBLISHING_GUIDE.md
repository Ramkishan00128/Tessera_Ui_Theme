# npm Publishing Guide — Tessera UI

> **Current Publication Status:** No packages have been published to the public npm registry (`https://registry.npmjs.org`). All 15 packages have been packaged locally with `npm pack`, validated with `publint`, and tested via `.tgz` tarballs in isolated consumer projects.

---

## 1. Prerequisites for Maintainers

1. **npm Organization & Access**: Ensure `@tessera-ui` exists on npm and the release account/OIDC workflow has publish rights.
2. **Trusted Publishing (OIDC) or Granular Token**:
   - Configure npm Trusted Publishing for the GitHub repository (`/.github/workflows/release.yml` with `id-token: write` and `NPM_CONFIG_PROVENANCE: 'true'`), **or** store a granular `NPM_TOKEN` with `Automation` permissions in GitHub repository secrets.
3. **Node.js & npm Toolchain**: Node.js `>=22.0.0` and `npm@10.9.9` (`packageManager` in root `package.json`).

---

## 2. Pre-Publish Verification Checklist

Run these commands locally before cutting a release:

```bash
if [ -f package-lock.json ]; then npm ci; else npm install --no-audit --no-fund; fi
npm run build:all
npm run build:registry
npm run build             # root docs portal production build + CSP/_headers/health.json output
npm run verify            # typecheck, eslint, prettier check, vitest (incl. phase11-tarball-frameworks), publint
npm run release:dry-run   # SemVer matrix, bundle budgets, tarball inspection, changeset check
```

Optional dry-run publish preview per workspace (never mutates npm):

```bash
npm publish --workspaces --dry-run
```

---

## 3. Recommended Publish Workflow (Changesets)

1. Developers add a changeset on feature PRs:
   ```bash
   npx changeset
   ```
2. On merge to `main`, `.github/workflows/release.yml` runs `changesets/action@v1`:
   - Opens/updates the **Version Packages** PR (`npx changeset version`), bumping linked package versions and updating `CHANGELOG.md`.
   - When the Version Packages PR is merged to `main`, `npx changeset publish` publishes updated packages to npm with `--provenance` enabled (`"publishConfig": { "access": "public", "provenance": true }`) and pushes git tags.

---

## 4. Rollback & Deprecation Policy

- Never unpublish stable releases after consumers may depend on them; instead publish a patch fix or issue `npm deprecate @tessera-ui/<pkg>@<version> "<reason>"`.
