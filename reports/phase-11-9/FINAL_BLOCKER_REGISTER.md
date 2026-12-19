# Final Blocker Register — Tessera UI (Phase 11.9)

| Blocker | Acceptance Condition | Initial Status | Final Status | Evidence Reference | Workflow URL / HTTP Evidence | Remaining Limitations |
| :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **`BLK-01`** | Remote Playwright passes against authorized staging | `BLOCKED` | **`BLOCKED`** | `REMOTE_PLAYWRIGHT_REPORT.md` | None — no `.git`, no `gh`, no staging URL | Local Phase 11.8 Chromium `8/8` pass does not satisfy remote staging acceptance |
| **`BLK-02`** | Six valid Lighthouse runs completed (`3` desktop + `3` mobile) | `BLOCKED` | **`BLOCKED`** | `LIGHTHOUSE_VERIFICATION_REPORT.md` | None — `LH_LOCAL_EXIT=1`, no remote run | `0/6` audits executed; no Core Web Vitals telemetry captured |
| **`BLK-03`** | Cloud Run health and actual HTTP security headers verified | `BLOCKED` | **`BLOCKED`** | `CLOUD_RUN_SECURITY_VERIFICATION.md`, `evidence/cloudrun-dev-probe.json`, `evidence/cloudrun-shared-probe.json` | Dev: `HTTP/2 302 -> /__cookie_check.html`; Shared: `HTTP/2 404` (`0 B`) | No `gcloud`, no `docker`, no deployment approval, no serving/header container in repo |

*Previously open local defects `A11Y-01` and `RESP-01` remain closed and verified locally from Phase 11.8 (`8/8` Playwright pass, `0` axe violations, `390px` mobile `scrollWidth`).*
