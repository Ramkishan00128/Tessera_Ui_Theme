# GitHub Actions & Tooling Security Audit — Tessera UI (Phase 11.6)

**Files Audited:**
- `.github/workflows/phase-11-browser-verification.yml` *(new)*
- `.github/workflows/phase-11-lighthouse.yml` *(new)*
- `.github/workflows/ci.yml` *(existing)*
- `.github/workflows/release.yml` *(existing)*
- `playwright.config.ts`, `tests/e2e/phase11/helpers.ts`, `tooling/verify-cloudrun-staging.mjs`, `tooling/run-lighthouse-audit.mjs`

**Overall Classification:** **`VERIFIED`** *(New workflows and scripts pass all trigger, injection, secret-handling, permission, and redaction controls; two minor hygiene improvements noted for pre-existing `ci.yml`)*

---

## 1. Security Controls Verified in New Phase 11.6 Workflows & Scripts

| Control | Verification Finding | Status |
| :--- | :--- | :--- |
| **Safe Workflow Triggers** | Both `.github/workflows/phase-11-browser-verification.yml` and `phase-11-lighthouse.yml` run **only** on `workflow_dispatch` and `workflow_call` — zero exposure of OIDC / staging tokens to untrusted `pull_request` / `pull_request_target` events | **`VERIFIED`** |
| **Least-Privilege `GITHUB_TOKEN`** | Both new workflows declare explicit top-level `permissions: { contents: read, id-token: write }` (only needed for optional Google Cloud WIF `id_token` exchange) | **`VERIFIED`** |
| **No Command / Script Injection** | User-supplied `staging_url` and `runs` are passed exclusively via job-level `env:` (`STAGING_URL`, `LH_RUNS`), never interpolated directly into `run:` shell commands with `${{ inputs.* }}` | **`VERIFIED`** |
| **Credential Masking & Temp-File Cleanup** | Optional GCP WIF `id_token` is passed via `env: TOKEN_VAL` and immediately masked with `::add-mask::${TOKEN_VAL}` before writing `GITHUB_ENV`. `run-lighthouse-audit.mjs` writes `--extra-headers` to a `0600` temp file removed in `finally` | **`VERIFIED`** |
| **Strict Origin & Host Validation** | `playwright.config.ts`, `helpers.ts`, `verify-cloudrun-staging.mjs`, and `run-lighthouse-audit.mjs` require `https://` for remote targets, disallow silent localhost fallbacks, abort cleanly on auth redirects, and redact sensitive headers/URLs in outputs | **`VERIFIED`** |
| **Deterministic Tooling Pinning** | `package.json` pins `@playwright/test@^1.66.1` (`1.66.1` installed) and `@axe-core/playwright@^4.14.1` (`4.14.1` installed); `phase-11-lighthouse.yml` installs pinned `lighthouse@13.9.0` cleanly | **`VERIFIED`** |
| **Job Timeouts & Concurrency** | Both new workflows enforce `timeout-minutes` (`20` / `25`) and per-workflow `concurrency` cancellation | **`VERIFIED`** |

---

## 2. Observations on Pre-Existing Workflows (`ci.yml` & `release.yml` — Untouched)

1. **`ci.yml` Explicit Top-Level `permissions:`:** `.github/workflows/ci.yml` relies on repository default `GITHUB_TOKEN` permissions instead of declaring `permissions: { contents: read }`. Adding explicit `permissions: contents: read` is recommended as hardening hygiene.
2. **`ci.yml` `npm audit` Lockfile Dependency:** Locally, `npm audit --omit=dev --audit-level=high` exits `1` (`ENOLOCK`) because the workspace commits `bun.lock` and `pnpm-lock.yaml` rather than `package-lock.json`. In GitHub Actions, `npm install --no-audit --no-fund` generates a runner-local `package-lock.json` prior to `npm audit` (step `68`), allowing CI audit to proceed, whereas `bun audit` runs locally (`exit 0`, `570` packages checked, `0` vulnerabilities).
3. **`release.yml` Safe Gating:** Uses `changesets/action@v1` with `NPM_CONFIG_PROVENANCE: 'true'` and runs full `verify`, `check:versions`, `check:bundles`, and `check:tarballs` prior to any release action.
