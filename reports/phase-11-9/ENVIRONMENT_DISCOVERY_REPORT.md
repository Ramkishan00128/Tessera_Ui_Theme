# Environment Discovery Report — Tessera UI (Phase 11.9)

**Inspection Timestamp:** `2026-12-19T07:08:01Z`  
**Overall External Tooling Status:** **`BLOCKED`** *(Git repository, GitHub CLI, Google Cloud CLI, Docker, Lighthouse, and staging credentials are absent)*

---

## 1. Git & Repository State

| Check | Result | Status |
| :--- | :--- | :---: |
| `.git` directory | `ls: cannot access '.git': No such file or directory` | **`BLOCKED`** |
| `git status` / `git remote -v` | `fatal: not a git repository (or any of the parent directories): .git` | **`BLOCKED`** |
| Active branch / commit SHA / remote | Unavailable (not a Git checkout) | **`BLOCKED`** |
| Workflow files present locally | `.github/workflows/phase-11-browser-verification.yml`, `.github/workflows/phase-11-lighthouse.yml`, `ci.yml`, `release.yml` | **`VERIFIED`** |
| Workflows committed & pushed to GitHub | Cannot verify without `.git` and `gh` | **`NOT VERIFIED`** |
| Lockfiles present | `bun.lock` (`163,572 B`), `pnpm-lock.yaml` (`213,346 B`); no `package-lock.json` | **`VERIFIED`** |

---

## 2. Installed vs. Missing Binaries

| Tool | Status | Path / Version | Impact |
| :--- | :---: | :--- | :--- |
| `node` | **`VERIFIED`** | `/usr/local/bin/node` (`v22.24.0`) | Local builds, tests, scripts |
| `npm` | **`VERIFIED`** | `/usr/local/bin/npm` (`10.9.9`) | Local workspace scripts |
| `yarn` | **`VERIFIED`** | `/usr/local/bin/yarn` (`1.22.22`) | Available |
| `bun` | **`VERIFIED`** | `/usr/local/bin/bun` (`1.4.5`) | Local audit (`bun audit`) |
| `corepack` | **`VERIFIED`** | `/usr/local/bin/corepack` | Available |
| `git` | **`VERIFIED`** | `/usr/bin/git` | Binary installed, no `.git` repo |
| `curl` | **`VERIFIED`** | `/usr/bin/curl` | Network probe utility |
| Local Chromium | **`VERIFIED`** | `/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell` | Local pre-staging diagnostics only |
| `gh` | **`BLOCKED`** | Missing | Blocks dispatching/reading remote GitHub Actions (`BLK-01`, `BLK-02`) |
| `gcloud` | **`BLOCKED`** | Missing | Blocks Cloud Run inspection, deployment, IAM token minting (`BLK-03`) |
| `docker` | **`BLOCKED`** | Missing | Blocks local container build/scan (`BLK-03`) |
| `lighthouse` | **`BLOCKED`** | Missing (`LH_LOCAL_EXIT=1`) | Blocks local Lighthouse CLI execution (`BLK-02`) |
| `pnpm` | **`BLOCKED`** | Missing | Blocks local `pnpm` / Tailwind v3 matrix (`RSK-03`) |

---

## 3. Environment Variable Names (Values Never Printed)

Relevant names present: `APP_URL`, `CLOUD_RUN_TIMEOUT_SECONDS`, `CONTROL_PLANE_PORT`, `DEFAULT_APP_PORT`, `GOOGLE_RUNTIME`, `NGINX_PORT`, `PLAYWRIGHT_BROWSERS_PATH`, `PLAYWRIGHT_CLI_VERSION`, `PORT`.

Absent: `STAGING_URL`, `CLOUDRUN_ID_TOKEN`, `STAGING_AUTH_TOKEN`, `GCP_*`, `GITHUB_TOKEN`, `GH_TOKEN`.

---

## 4. Missing Prerequisites & Dependent Blockers

| Missing Prerequisite | How Maintainer Obtains / Configures | Dependent Blocker | Independent Local Work Possible? |
| :--- | :--- | :---: | :---: |
| Git repository with remote push access | Run from the authoritative Git checkout connected to GitHub | `BLK-01`, `BLK-02` | Yes (local verification passes) |
| Authenticated `gh` CLI (`workflow` scope) | Install `gh` and run `gh auth login` | `BLK-01`, `BLK-02` | Yes |
| Authenticated `gcloud` CLI + staging GCP project/region/service | Install `gcloud`, authenticate, supply `STAGING_PROJECT`, `STAGING_REGION`, `STAGING_SERVICE` | `BLK-03` | Yes |
| Cloud Run IAM roles (`run.admin`, `artifactregistry.writer`, `run.invoker`, WIF binding) | Grant via GCP IAM policy on the designated staging project/service | `BLK-03`, `BLK-01`, `BLK-02` | Yes |
| Explicit human approval for first staging deployment | Confirm the approval gate checklist in `STAGING_DEPLOYMENT_REPORT.md` | `BLK-03` | Yes |
| Docker / Cloud Build | Run in Cloud Build or maintainer workstation with Docker installed | `BLK-03` | Yes |
