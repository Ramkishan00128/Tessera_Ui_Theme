# External CI Readiness — Tessera UI (Phase 11.8)

**Remote Execution Status:** **`BLOCKED`** *(No `.git` repository, no `gh` CLI, and no GitHub Actions access in this environment — zero remote run IDs exist)*  
**Workflow Configuration Readiness:** **`READY FOR EXTERNAL DISPATCH`**

---

## 1. Workflow Verification Audit

Both workflows were verified against Phase 11.8 requirements:

| Check | `.github/workflows/phase-11-browser-verification.yml` | `.github/workflows/phase-11-lighthouse.yml` |
| :--- | :--- | :--- |
| **Triggers** | `workflow_dispatch`, `workflow_call` only (no untrusted PR access) | `workflow_dispatch`, `workflow_call` only |
| **Permissions** | `contents: read`, `id-token: write` | `contents: read`, `id-token: write` |
| **Input Validation** | `staging_url` bound via `env: STAGING_URL`, checked `https://` | `staging_url` + `runs` bound via `env:`, checked `https://` & integer `3..10` |
| **Browser Install** | `npx playwright install --with-deps chromium` | `npx playwright install --with-deps chromium` + `CHROME_PATH` export |
| **Playwright / Lighthouse Config** | Uses `playwright.config.ts` (`PLAYWRIGHT_EXECUTABLE_PATH` unset -> CI default rev) | Installs pinned `lighthouse@13.9.0` in `/tmp/lh-runner` (`runs=3` desktop + mobile) |
| **Auth & Secret Redaction** | Optional WIF `id_token`, `::add-mask::`, `id_token_include_email: false` | Same WIF pattern + `0600` temp header file removed in `finally` |
| **Artifact Upload** | `playwright-report/phase11/`, `test-results/phase11/` (`14`-day retention, `if: always()`) | `lighthouse-results/phase11/` (`14`-day retention, `if: always()`) |
| **Fail-Closed Exit** | Exits non-zero on invalid URL, missing/failed tests, or uncaught errors | Exits non-zero on invalid URL/runs, missing binary, or audit failures |

### Recommended Hardening (Optional Before Dispatch)

1. Add `--strict` to `node tooling/verify-cloudrun-staging.mjs` (line `84` in browser workflow; line `92` in Lighthouse workflow) so missing HTTP security headers hard-fail preflight rather than returning `PARTIALLY_VERIFIED` with exit `0`.
2. Pin third-party GitHub Actions (`actions/checkout@v4`, `setup-node@v4`, `upload-artifact@v4`, `google-github-actions/auth@v2`) to immutable 40-char commit SHAs.
3. Add explicit `permissions: { contents: read }` to pre-existing `.github/workflows/ci.yml`.
4. Note `lighthouse@13.9.1` is available on npm (`13.9.0` is pinned in workflow).

---

## 2. Exact Maintainer Commands to Execute Externally

Once pushed to GitHub with an authorized Cloud Run staging URL:

```bash
# 1. Dispatch real-browser Playwright + axe-core + responsive verification (BLK-01)
gh workflow run phase-11-browser-verification.yml \
  -f staging_url="https://<authorized-staging-host>"

# 2. Dispatch Lighthouse desktop & mobile audit (BLK-02, 3 runs each)
gh workflow run phase-11-lighthouse.yml \
  -f staging_url="https://<authorized-staging-host>" \
  -f runs="3"

# 3. Monitor runs & download artifacts
gh run list --workflow=phase-11-browser-verification.yml --limit 3
gh run list --workflow=phase-11-lighthouse.yml --limit 3
```
