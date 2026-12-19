# Cloud Run Deployment Readiness — Tessera UI (Phase 11.10)

**Cloud Access & Deployment Status:** **`BLOCKED`** *(`gcloud` CLI, GCP credentials, target project/region/service, and explicit human approval are unavailable)*

---

## 1. Deployment Plan (Pending User Details & Explicit Approval)

| # | Parameter | Value / Status |
| :-: | :--- | :--- |
| 1 | GCP Project | **`UNKNOWN` — user must supply (non-production staging project)** |
| 2 | Region | **`UNKNOWN` — user must supply** |
| 3 | Cloud Run Service Name | **`UNKNOWN` — user must supply** |
| 4 | Artifact Registry Repository | **`UNKNOWN` — user must supply** |
| 5 | Container Image | Built from `/Dockerfile` (`nginxinc/nginx-unprivileged:1.27-alpine@sha256:65e3e85d...`) |
| 6 | CPU / Memory | `1 vCPU` / `256Mi–512Mi` RAM |
| 7 | Request Concurrency | `80` (default Cloud Run static serving) |
| 8 | Min / Max Instances | `0` / `1` (scale-to-zero staging) |
| 9 | Authentication Model | Private (`--no-allow-unauthenticated`); CI invokes via GCP WIF `id_token` (`roles/run.invoker`) |
| 10 | Environment Variables | None required at runtime (static SPA) |
| 11 | Health Check | `GET /health.json` on port `8080` (`{"status":"ok","service":"tessera-ui-docs","version":"0.1.0"}`) |
| 12 | Security-Header Validation | `node tooling/verify-cloudrun-staging.mjs --url="https://<staging-host>" --strict` (exit `0`) |
| 13 | Rollback Strategy | `gcloud run services update-traffic <service> --to-revisions=<prev>=100` or delete staging service |
| 14 | Estimated Cost Implications | Low staging footprint (scale-to-zero, single static container) |

---

## 2. Approval Gate

Zero cloud mutations performed: no Artifact Registry repo created, no image pushed, no Cloud Run service/revision created, no IAM changes made, no public access enabled. Explicit user approval is required before executing any deployment command.
