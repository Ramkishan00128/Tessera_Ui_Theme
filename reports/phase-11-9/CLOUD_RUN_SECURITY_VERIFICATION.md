# Cloud Run Security Verification — Tessera UI (Phase 11.9)

**Blocker ID:** `BLK-03`  
**Status:** **`BLOCKED`** *(No authorized `HTTP 200` Cloud Run staging response available; real security headers could not be verified on deployed infrastructure)*

---

## 1. Fresh Live HTTP Probes (`2026-12-19T07:08:03Z–07:08:04Z`)

Executed `node tooling/verify-cloudrun-staging.mjs` against both referenced origins (cookies/tokens redacted by script):

| Origin | `/` Status | `/health.json` Status | `http://` Redirect | Classification | Evidence |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `https://ais-dev-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app` | **`302`** | **`302`** | `302 -> https://.../` | **`BLOCKED_AUTH`** (`DEV_EXIT=1`) | `evidence/cloudrun-dev-probe.json` |
| `https://ais-pre-44cw2wt3jjq62dejjgiyze-963791892992.asia-northeast1.run.app` | **`404`** (`0 B`) | **`404`** (`0 B`) | `404` | **`FAILED_NOT_FOUND`** (`SHARED_EXIT=1`) | `evidence/cloudrun-shared-probe.json` |

### Exact Observed Headers on Dev Origin (`302` Auth Gate — NOT Application Response)

- `server`: `Google Frontend`
- `location`: `/__cookie_check.html` (query redacted/sanitized by script)
- `content-security-policy`: `frame-ancestors 'self' https://aistudio.google.com ...` *(platform gate header only)*
- `set-cookie`: `[REDACTED]`
- `strict-transport-security`: `null` *(absent)*
- `x-content-type-options`: `null` *(absent)*
- `referrer-policy`: `null` *(absent)*
- `permissions-policy`: `null` *(absent)*
- `cache-control`: `null` *(absent)*

### Application Asset & Route Checks

| Check | Status |
| :--- | :---: |
| `/` returns HTTP 200 without auth/cookie redirect | **`BLOCKED`** |
| `/health.json` returns HTTP 200 valid JSON | **`BLOCKED`** |
| Representative JS asset response & `immutable` caching | **`BLOCKED`** |
| Representative CSS asset response & `immutable` caching | **`BLOCKED`** |
| Unknown client-side route SPA fallback | **`BLOCKED`** |
| Missing asset returns `404` | **`BLOCKED`** |

*Headers in `public/_headers` and `nginx.conf` proposals are **not** counted as verified live HTTP evidence. `BLK-03` remains `BLOCKED` until `verify-cloudrun-staging.mjs --url=<authorized-origin> --strict` exits `0` against a deployed `HTTP 200` staging revision.*
