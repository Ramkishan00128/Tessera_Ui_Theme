# Lighthouse Verification Report — Tessera UI (Phase 11.9)

**Blocker ID:** `BLK-02`  
**Status:** **`BLOCKED`** *(`0/3` desktop and `0/3` mobile audits executed — zero fabricated metrics)*

---

## 1. Execution Status

| Field | Value |
| :--- | :--- |
| Workflow | `.github/workflows/phase-11-lighthouse.yml` |
| GitHub Actions Run ID / URL | **`NOT APPLICABLE` (`BLOCKED` — no `.git` / `gh`)** |
| Local `lighthouse` Binary | Missing (`npx --no-install lighthouse --version` exited `1`; `13.9.1` on npm, workflow pins `13.9.0`) |
| Staging Revision | **`BLOCKED` (no deployed staging revision)** |
| Valid Desktop Audits Completed | **`0 / 3`** |
| Valid Mobile Audits Completed | **`0 / 3`** |

---

## 2. Audit Results vs. Acceptance Targets

### Desktop (`3` required runs)

| Run | Perf (≥90) | A11y (≥95) | Best Practices (≥95) | SEO (≥90) | FCP | LCP (≤2.5s) | TBT (≤200ms) | CLS (≤0.1) | Speed Index |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| 1 | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` |
| 2 | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` |
| 3 | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` |
| **Median** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** |

### Mobile (`3` required runs)

| Run | Perf (≥90) | A11y (≥95) | Best Practices (≥95) | SEO (≥90) | FCP | LCP (≤2.5s) | TBT (≤200ms) | CLS (≤0.1) | Speed Index |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| 1 | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` |
| 2 | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` |
| 3 | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` | `BLOCKED` |
| **Median** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** | **`BLOCKED`** |

---

## 3. Known Performance Watch-Items to Measure First

1. Render-blocking Google Fonts `<link rel="stylesheet">` in `index.html:21-24` may affect simulated mobile FCP/LCP.
2. Lazy chunk `docs-api-json` (`541.65 kB` raw / `43.55 kB` gz) triggers Vite's `> 500 kB` advisory (excluded from initial boot chunks).
3. All `24/24` bundle budgets continue to pass locally (`check:bundles` exit `0`).

---

## 4. Required Command to Close `BLK-02`

```bash
gh workflow run phase-11-lighthouse.yml \
  -f staging_url="https://<authorized-staging-host>" \
  -f runs="3"
```
