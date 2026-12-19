# CI Security Review — Tessera UI (Phase 11.7)

**Overall Classification:** **`VERIFIED` (New Phase 11 Workflows Pass Security Controls)** / **`DOCUMENTED NON-BLOCKING` (Hardening Recommendations Noted)**  
**Scope:** `.github/workflows/phase-11-browser-verification.yml`, `.github/workflows/phase-11-lighthouse.yml`, `.github/workflows/ci.yml`, `.github/workflows/release.yml`, and verification scripts (`playwright.config.ts`, `tooling/verify-cloudrun-staging.mjs`, `tooling/run-lighthouse-audit.mjs`).

---

## 1. Security Control Matrix

| Control | `phase-11-browser-verification.yml` | `phase-11-lighthouse.yml` | `ci.yml` | `release.yml` |
| :--- | :--- | :--- | :--- | :--- |
| **Triggers** | `workflow_dispatch`, `workflow_call` only (**safe**) | `workflow_dispatch`, `workflow_call` only (**safe**) | `push` & `pull_request` on `main` | `push` on `main`, `workflow_dispatch` |
| **Explicit `GITHUB_TOKEN` Permissions** | `contents: read`, `id-token: write` (**VERIFIED**) | `contents: read`, `id-token: write` (**VERIFIED**) | **Missing** (relies on repo default — hardening recommended) | `contents: write`, `pull-requests: write`, `id-token: write` |
| **Input / Injection Handling** | `staging_url` bound via job `env: STAGING_URL`, validated as `https://` via `new URL()` (**VERIFIED**) | `staging_url` & `runs` bound via job `env: STAGING_URL` / `LH_RUNS`, validated as `https://` and integer `3..10` (**VERIFIED**) | No user inputs | No untrusted PR inputs |
| **Credential / OIDC Token Handling** | Optional GCP WIF (`id_token_include_email: false`), masked with `::add-mask::` before `GITHUB_ENV` (**VERIFIED**) | Same WIF pattern + `::add-mask::`; script uses `0600` temp file for extra headers, removed in `finally` (**VERIFIED**) | No secrets used | Uses `GITHUB_TOKEN`, `NPM_TOKEN`, `NPM_CONFIG_PROVENANCE: 'true'` |
| **Concurrency & Timeouts** | `concurrency` enabled; `timeout-minutes: 20` | `concurrency` enabled; `timeout-minutes: 25` | `concurrency` enabled; no explicit `timeout-minutes` | `concurrency` enabled; no explicit `timeout-minutes` |
| **Artifact Retention** | `14` days (`if: always()`, `if-no-files-found: warn`) | `14` days (`if: always()`, `if-no-files-found: warn`) | None uploaded | None uploaded |
| **Action Version Pinning** | Major tags (`@v4`, `@v2`) — SHA pinning recommended | Major tags (`@v4`, `@v2`) — SHA pinning recommended | Major tags (`@v4`) — SHA pinning recommended | Major tags (`@v4`, `@v1`) — SHA pinning recommended |
| **CLI Dependency Pinning** | `@playwright/test` (`1.66.1` installed) | `lighthouse@13.9.0` pinned in `/tmp/lh-runner` (`13.9.1` latest on npm) | Workspace dependencies | `changesets/action@v1` |
| **Unintended Publish Guarantee** | Zero npm publish or Git tag steps (**VERIFIED**) | Zero npm publish or Git tag steps (**VERIFIED**) | Zero npm publish or Git tag steps (**VERIFIED**) | Runs `verify`, `check:versions`, `check:bundles`, `check:tarballs` before Changesets action |

---

## 2. Phase 11.7 Findings & Hardening Recommendations

1. **Preflight `--strict` Gap (`P2` Hardening Note):** Both `phase-11-browser-verification.yml` (line 84) and `phase-11-lighthouse.yml` (line 92) invoke `node tooling/verify-cloudrun-staging.mjs --out ...` **without `--strict`**. A staging origin that responds `200 OK` without required HTTP security headers produces `PARTIALLY_VERIFIED` with exit code `0`, allowing browser/Lighthouse runs to continue without failing on missing headers. Add `--strict` if header compliance should hard-gate CI runs.
2. **Third-Party GitHub Action Pinning (`P3` Hardening Note):** All four workflows pin external actions by mutable major tags (`actions/checkout@v4`, `actions/setup-node@v4`, `actions/upload-artifact@v4`, `google-github-actions/auth@v2`, `changesets/action@v1`) rather than immutable 40-character commit SHAs.
3. **`ci.yml` Explicit Top-Level `permissions:` (`P3` Hardening Note):** Add `permissions: { contents: read }` to `.github/workflows/ci.yml` to enforce least privilege independent of repository-level defaults.
4. **Lockfile & `npm audit` Parity (`P3` Note):** Locally, `npm audit --omit=dev --audit-level=high` exits `1` (`ENOLOCK`) because the repository commits `bun.lock` and `pnpm-lock.yaml` rather than `package-lock.json`. In GitHub Actions, `npm install --no-audit --no-fund` generates a runner-local lockfile before step 68 runs `npm audit`; local audits succeed cleanly via `bun audit` (`exit 0`, `570` packages checked, `0` vulnerabilities).
5. **No Remote Workflow Execution in Phase 11.7:** This environment has no `.git` repository, no `gh` CLI, and no GitHub Actions credentials, so no remote runs were triggered (`BLK-01`, `BLK-02`).
6. **Optional Local Chromium Override (`playwright.config.ts`):** Phase 11.7 added optional `PLAYWRIGHT_EXECUTABLE_PATH` support for local diagnostics only. It defaults to `undefined` when unset and does not alter CI behavior, origin validation, or security controls.

---

## 3. Non-Publishing & Non-Tampering Confirmation

- Zero npm packages were published.
- Zero Git tags or GitHub releases were created.
- Zero secrets, tokens, cookies, or credential values were logged or committed.
- Zero security controls, CSP directives, or Cloud Run authentication gates were bypassed or weakened.
