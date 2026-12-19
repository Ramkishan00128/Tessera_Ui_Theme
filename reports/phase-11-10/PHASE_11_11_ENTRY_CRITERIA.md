# Phase 11.11 Entry Criteria — Tessera UI

**Status:** **`BLOCKED` — Do NOT execute Phase 11.11 automatically.**

Phase 11.11 (actual staging deployment, image scan, live HTTP header validation, and remote Playwright/Lighthouse execution) may begin only once the maintainer provides:

1. **Authoritative Git checkout** (`INFRA-01`) with `/Dockerfile`, `/nginx.conf`, `/.dockerignore`, and Phase 11.8–11.10 changes pushed to GitHub.
2. **Authenticated `gh` CLI** (`INFRA-02`) with `workflow` scope on the target repository.
3. **Authenticated `gcloud` CLI** (`INFRA-03`) or Cloud Build pipeline with staging permissions.
4. **Confirmed staging target details** (`INFRA-04`): non-production GCP project ID, region, Cloud Run service name, and Artifact Registry repository.
5. **Explicit human approval** (`INFRA-05`) for the private staging deployment plan (`CLOUD_RUN_DEPLOYMENT_READINESS.md`).
6. **Container build & vulnerability scan runner** (`INFRA-06`): Docker daemon or Cloud Build + Trivy / Artifact Registry scanning.

Once satisfied, Phase 11.11 builds, scans, deploys to staging, verifies `verify-cloudrun-staging.mjs --strict`, and runs both GitHub Actions verification workflows (`BLK-01`, `BLK-02`, `BLK-03`).

*Phase 12 remains strictly paused. Zero npm publishing, Git release tags, or production deployments are authorized.*
