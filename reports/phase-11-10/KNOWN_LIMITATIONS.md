# Known Limitations — Tessera UI (Phase 11.10)

1. **No Git Checkout / GitHub Access (`BLOCKED`):** `.git`, `gh`, and remote repository URL are absent (`INFRA-01`, `INFRA-02`).
2. **No GCP / Cloud Run / Docker / Scanner Access (`BLOCKED`):** `gcloud`, `docker`, `podman`, `buildah`, `skopeo`, and `trivy` are absent (`INFRA-03`, `INFRA-06`).
3. **Unverified Container Build Under `--ignore-scripts` (`NOT VERIFIED`):** First real Docker build must confirm `bun install --frozen-lockfile --ignore-scripts` works cleanly for `esbuild`/`turbo` platform binaries in `node:22-alpine`.
4. **No Live `nginx -t` Run (`NOT VERIFIED`):** `/nginx.conf` passed static structural validation (`7/7` balanced braces, header repetition across all 4 response locations), not live `nginx -t`.
5. **No Lighthouse Binary (`BLOCKED`):** `lighthouse` CLI absent locally (`BLK-02`).
6. **Manual AT QA & `pnpm`/Tailwind v3 Matrix (`NOT VERIFIED` / `BLOCKED`):** VoiceOver/NVDA, `forced-colors`, and `pnpm` remain unexecuted locally.
7. **Lockfile & CI Hardening:** No `package-lock.json` committed (`npm audit` returns `ENOLOCK`; `bun audit` passes `0` vulnerabilities). Workflows still use major tags (`@v4`/`@v2`/`@v1`) rather than 40-char commit SHAs, `ci.yml` omits top-level `permissions:`, and Phase 11 workflows omit `--strict` on `verify-cloudrun-staging.mjs`.
