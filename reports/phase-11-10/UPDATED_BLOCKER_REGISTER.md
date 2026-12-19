# Updated Blocker Register — Tessera UI (Phase 11.10)

## 1. Infrastructure Bootstrap Prerequisites (`INFRA-01`–`INFRA-06`)

| ID | Description | Status | Evidence / Missing Requirement |
| :--- | :--- | :---: | :--- |
| **`INFRA-01`** | Authoritative Git checkout | **`BLOCKED`** | No `.git` directory or remote URL |
| **`INFRA-02`** | GitHub CLI and repository authorization | **`BLOCKED`** | `gh` CLI missing; no `GITHUB_TOKEN`/`GH_TOKEN` |
| **`INFRA-03`** | Google Cloud CLI and authorized account | **`BLOCKED`** | `gcloud` CLI missing; no `GCP_*` credentials |
| **`INFRA-04`** | Confirmed staging project and region | **`BLOCKED`** | Not supplied by maintainer |
| **`INFRA-05`** | Explicit staging deployment approval | **`BLOCKED`** | Not yet granted |
| **`INFRA-06`** | Hardened reproducible container image | **`BLOCKED`** *(files verified; build/scan blocked)* | `/Dockerfile`, `/nginx.conf`, `/.dockerignore` created with real Docker Hub SHA-256 digests (`container-static-validation.json`); live `docker build` + vulnerability scan await Docker / Cloud Build |

## 2. External Verification Blockers (`BLK-01`–`BLK-03`)

| Blocker | Required Evidence | Status | Notes |
| :--- | :--- | :---: | :--- |
| **`BLK-01`** | Successful remote Playwright workflow against staging | **`BLOCKED`** | Depends on `INFRA-01`–`INFRA-06` and `BLK-03` |
| **`BLK-02`** | Six valid Lighthouse audits (`3` desktop + `3` mobile) | **`BLOCKED`** | Depends on `INFRA-01`–`INFRA-06` and `BLK-03` |
| **`BLK-03`** | Cloud Run health (`HTTP 200`) and actual HTTP security headers (`--strict`) | **`BLOCKED`** | Depends on `INFRA-03`–`INFRA-06` |
