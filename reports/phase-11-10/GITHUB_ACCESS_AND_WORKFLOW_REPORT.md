# GitHub Access and Workflow Report — Tessera UI (Phase 11.10)

**GitHub Access Status:** **`BLOCKED`** *(No `.git`, no remote URL configured in `package.json`/`README.md`/`.github/`, no `gh` CLI)*  
**Static Workflow YAML Validation:** **`VERIFIED`** *(All `4` workflows parsed cleanly via `yaml@2.9.1` — `evidence/workflow-yaml-validation.json`)*

---

## 1. Repository Access Status

- Repository URL search (`grep` across `package.json`, `README.md`, `.github/`) returned zero GitHub remote URLs — none were guessed.
- User action required: provide the authoritative GitHub repository URL and run from a cloned checkout with authenticated `gh` CLI (`workflow` scope).

---

## 2. Static YAML & Configuration Audit

| Workflow File | YAML Valid | Tabs | Triggers | Top-Level Permissions | Jobs |
| :--- | :---: | :---: | :--- | :--- | :--- |
| `.github/workflows/ci.yml` | **`true`** | `false` | `push`, `pull_request` | `null` *(add `contents: read` recommended)* | `verify` |
| `.github/workflows/phase-11-browser-verification.yml` | **`true`** | `false` | `workflow_dispatch`, `workflow_call` | `contents: read`, `id-token: write` | `playwright-staging` |
| `.github/workflows/phase-11-lighthouse.yml` | **`true`** | `false` | `workflow_dispatch`, `workflow_call` | `contents: read`, `id-token: write` | `lighthouse-audit` |
| `.github/workflows/release.yml` | **`true`** | `false` | `push`, `workflow_dispatch` | `null` (job-level write scopes) | `release` |

### Verified Workflow Controls (Phase 11 Verification Workflows)

- `staging_url` and `runs` inputs bound strictly via job `env:` and validated (`https://`, integer `3..10`).
- Optional GCP WIF `id_token` masked with `::add-mask::` before `GITHUB_ENV`.
- Artifacts upload with `if: always()` and `14`-day retention.
- Browser install via `npx playwright install --with-deps chromium`; Lighthouse pinned at `13.9.0` in `/tmp/lh-runner`.
- Fail-closed exit on missing/invalid URL, auth redirects, or failed tests/audits.
- **Not dispatched** in Phase 11.10 (staging deployment not yet approved/executed).

### Hardening Notes

1. Add `--strict` to `node tooling/verify-cloudrun-staging.mjs` inside both Phase 11 workflows so missing HTTP security headers hard-fail preflight.
2. Pin third-party GitHub Actions to 40-char immutable commit SHAs.
3. Add explicit `permissions: { contents: read }` to `ci.yml`.
