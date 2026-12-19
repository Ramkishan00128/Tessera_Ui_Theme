# Updated Release Blockers — Tessera UI (Phase 11.8)

**Local Defect Blockers Cleared:** **`2/2` (`A11Y-01`, `RESP-01`)**  
**Remaining External Release Blockers:** **`3` (`BLK-01`, `BLK-02`, `BLK-03`)**

---

## 1. Status of Phase 11.7 Blockers

| ID | Priority | Item | Phase 11.7 Status | Phase 11.8 Status | Summary |
| :--- | :---: | :--- | :---: | :---: | :--- |
| **`A11Y-01`** | P1 | Search & Dark-mode accessible-name mismatches + Guides scrollable code container | `FAILED` | **`FIXED AND VERIFIED` (local)** | Fixed in `src/App.tsx`, `src/docs/PlaygroundEngine.tsx`, `src/docs/CodeBlock.tsx`. Verified `0` axe violations across all 6 routes + `components-dark-preview` (`8/8` Playwright tests pass). |
| **`RESP-01`** | P2 | Theme Studio `390×844` horizontal overflow (`+64px`) | `FAILED` | **`FIXED AND VERIFIED` (local)** | Fixed in `packages/components/src/styles.css` & `src/components/ThemeStudio.tsx`. Verified `scrollWidth === 390` (`0px` overflow) at `390×844` and `0px` on all 4 viewports. |
| **`BLK-01`** | **P0** | Real Staging Browser Verification (`phase-11-browser-verification.yml`) | `BLOCKED` | **`BLOCKED`** | Cannot run remotely from this environment (no `.git`, no `gh`, no `200 OK` staging URL). |
| **`BLK-02`** | **P0** | Lighthouse & Core Web Vitals (`phase-11-lighthouse.yml`) | `BLOCKED` | **`BLOCKED`** | Cannot run remotely (`0/3` desktop, `0/3` mobile; `lighthouse` CLI absent locally; no staging URL). |
| **`BLK-03`** | **P0** | Cloud Run Staging & Actual HTTP Security Headers | `BLOCKED` | **`BLOCKED`** | Dev (`302`), Shared (`404`); no `gcloud`/deploy permissions; proposal ready in `STAGING_INFRASTRUCTURE_PROPOSAL.md`. |

---

## 2. Non-Blocking Open Follow-Ups

- **Manual Assistive-Technology QA (`NOT VERIFIED`):** VoiceOver / NVDA walkthrough and CSS `forced-colors: active` verification on live staging.
- **`RSK-03` (`BLOCKED`):** `pnpm` & `tailwindcss@3` PostCSS CLI matrix in CI.
- **CI Hardening:** Add `--strict` to `verify-cloudrun-staging.mjs` in Phase 11 workflows, pin actions to 40-char SHAs, and add explicit `permissions: { contents: read }` in `ci.yml`.
- **Minor Docs / Bundle Hygiene:** `RSK-02` CSP guide updates, `HYG-01` `BUNDLE_SIZE_REPORT.md` sync, `HYG-02` 4 untouched `packages/*/tests/**` typing lines, `HYG-04` `docs-api-json` chunk splitting, `HYG-05` third-party font CSP docs.
- **Minor Cosmetic `P3` Observations (Theme Studio `390×844`):** Adjacent inline header text spacing in `ThemePlaygroundPanel.tsx:154-160` and sample input clipping inside `max-w-52`.
