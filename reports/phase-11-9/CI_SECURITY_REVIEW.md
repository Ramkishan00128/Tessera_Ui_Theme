# CI Security Review — Tessera UI (Phase 11.9)

**Overall Status:** **`VERIFIED` (Pipeline Design & Local Audit Clean)** / **`NOT VERIFIED` (No Remote CI Run Executed)**

---

## 1. Security Control Checklist

| Control | Finding | Status |
| :--- | :--- | :---: |
| **Hardcoded credentials** | None found in audited workflows, scripts, or deployment proposals | **`VERIFIED`** |
| **GitHub secrets / OIDC handling** | Both Phase 11 workflows use optional GCP WIF (`id_token_include_email: false`), mask `id_token` via `::add-mask::`, and bind user inputs exclusively via `env:` (no shell interpolation) | **`VERIFIED`** |
| **Least-privilege permissions** | `phase-11-browser-verification.yml` and `phase-11-lighthouse.yml`: `contents: read`, `id-token: write`. Pre-existing `ci.yml` omits top-level `permissions:` (hardening note). | **`VERIFIED`** |
| **Action version pinning** | Third-party actions use mutable major tags (`@v4`, `@v2`, `@v1`); immutable 40-char SHA pinning recommended | **`NOT VERIFIED`** *(hardening recommended)* |
| **PR secret isolation** | Phase 11 verification workflows trigger exclusively on `workflow_dispatch` / `workflow_call` — never on untrusted `pull_request` events | **`VERIFIED`** |
| **Staging-only deployment restriction** | No automated deployment step exists; Cloud Run staging deployment awaits explicit human approval | **`VERIFIED`** |
| **No unintended npm publish / Git tags / production deploy** | Zero publishes, zero Git tags, zero production deploys executed; `release:dry-run` passed with `0` pending changesets | **`VERIFIED`** |
| **Artifact handling** | `14`-day retention; header/cookie values redacted by `verify-cloudrun-staging.mjs`; `run-lighthouse-audit.mjs` uses `0600` temp file removed in `finally` | **`VERIFIED`** |
| **Preflight strictness note** | Both Phase 11 workflows call `verify-cloudrun-staging.mjs` without `--strict` — adding `--strict` is recommended so missing HTTP security headers hard-fail CI | **`NOT VERIFIED`** *(hardening recommended)* |

---

## 2. Dependency Audit & Lockfile Consistency

- **`bun audit`:** **`VERIFIED`** (`exit 0`, `160 ms`, `0` vulnerabilities).
- **Lockfiles committed:** `bun.lock` (`163,572 B`) and `pnpm-lock.yaml` (`213,346 B`). No `package-lock.json` is committed (`npm audit --omit=dev --audit-level=high` returns `ENOLOCK` locally; CI generates a runner-local lockfile via `npm install --no-audit --no-fund`).
- **Docker build reproducibility note:** Proposed Dockerfile should use `bun install --frozen-lockfile` (or `pnpm install --frozen-lockfile`) rather than unlocked `npm install`.
