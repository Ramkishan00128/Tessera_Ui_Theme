# External Verification Readiness — Tessera UI (Phase 11.10)

**Workflow Static Readiness:** **`VERIFIED`** *(`yaml@2.9.1` parsed cleanly — `evidence/workflow-yaml-validation.json`)*  
**Remote Execution Status:** **`BLOCKED`** *(awaiting authorized staging deployment URL & GitHub push)*

---

## 1. Playwright Staging Workflow (`phase-11-browser-verification.yml`)

| Check | Status | Notes |
| :--- | :---: | :--- |
| Browser install (`playwright install --with-deps chromium`) | **`VERIFIED`** | Configured in workflow |
| Required env vars (`STAGING_URL`, optional `STAGING_AUTH_TOKEN`) | **`VERIFIED`** | Passed via `env:`, masked via `::add-mask::` |
| Auth handling (GCP WIF `id_token`) | **`VERIFIED`** | `id_token_include_email: false` |
| Routes, Theme Studio, 4 viewports, axe-core, screenshots | **`VERIFIED`** | Verified locally in Phase 11.8 (`8/8` pass) |
| Remote execution against staging | **`BLOCKED`** | Pending `BLK-03` deployment & GitHub dispatch |

## 2. Lighthouse Staging Workflow (`phase-11-lighthouse.yml`)

| Check | Status | Notes |
| :--- | :---: | :--- |
| Lighthouse version (`13.9.0` pinned) | **`VERIFIED`** | Installed in isolated `/tmp/lh-runner` (`13.9.1` npm latest) |
| Chromium binary (`CHROME_PATH`) | **`VERIFIED`** | Resolved from Playwright Chromium install |
| Desktop & Mobile (`3` independent runs each) | **`VERIFIED`** | Configured via `runs` input (`3..10`) |
| JSON & HTML artifact retention | **`VERIFIED`** | `14` days, `if: always()` |
| Fail-closed exit handling | **`VERIFIED`** | Non-zero exit on invalid URL/runs/preflight/audit error |
| Remote execution against staging | **`BLOCKED`** | Pending `BLK-03` deployment & GitHub dispatch |
