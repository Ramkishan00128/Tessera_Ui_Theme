# Updated Known Limitations — Tessera UI (Phase 11.9)

## 1. External Environment & Verification Limitations (`BLOCKED` / `NOT VERIFIED`)

1. **No Git Checkout / GitHub Access (`BLOCKED`):** `.git`, `gh`, and GitHub Actions dispatch access are unavailable in this environment (`BLK-01`, `BLK-02`).
2. **No GCP / Cloud Run / Docker Access (`BLOCKED`):** `gcloud`, `docker`, staging project ID, region, service name, and IAM permissions are unavailable (`BLK-03`).
3. **No Lighthouse Binary (`BLOCKED`):** `lighthouse` CLI is not installed locally (`BLK-02`).
4. **No Manual Assistive-Technology QA (`NOT VERIFIED`):** VoiceOver / NVDA screen-reader testing and OS `forced-colors: active` checks have not been executed on a live staging build.
5. **`pnpm` / Tailwind v3 Compatibility Matrix (`BLOCKED`):** `pnpm` is not installed locally (`RSK-03`).

## 2. Non-Blocking Code, Build & Documentation Limitations (`VERIFIED` as Known)

1. **Uncommitted `package-lock.json`:** Repository commits `bun.lock` and `pnpm-lock.yaml`, so `npm audit` exits `1` (`ENOLOCK`) locally while `bun audit` exits `0` (`0` vulnerabilities).
2. **CI Hardening Opportunities:** Mutable major-version tags (`@v4`, `@v2`, `@v1`) instead of SHA pinning; missing explicit top-level `permissions:` in `ci.yml`; missing `--strict` on `verify-cloudrun-staging.mjs` inside Phase 11 workflows.
3. **Container Proposal Hardening:** Phase 11.8 `Dockerfile` proposal should switch to `nginxinc/nginx-unprivileged:1.27-alpine`, pin SHA-256 digests, use frozen lockfile install, and add `.dockerignore` before deployment.
4. **Lazy Chunk Advisory (`HYG-04`):** `docs-api-json` is `541.65 kB` raw / `43.55 kB` gz (excluded from initial boot chunks).
5. **Minor Docs / Typing Hygiene:** `RSK-02` CSP guide updates, `HYG-01` `BUNDLE_SIZE_REPORT.md` table sync, `HYG-02` 4 untouched `packages/*/tests/**` typing lines, `HYG-05` third-party font CSP docs.
6. **Minor Theme Studio `390×844` Cosmetic Polish:** Adjacent inline text spacing in `ThemePlaygroundPanel.tsx:154-160` and sample input clipping inside `max-w-52`.
