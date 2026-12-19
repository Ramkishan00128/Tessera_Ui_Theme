# Bundle Report Reconciliation — Tessera UI (Phase 11.5)

**Source of Truth Used:** Live Phase 11.5 command executions — `npm run check:bundles` (`evidence/check-bundles.log`), `npm run check:tarballs` (`evidence/check-tarballs.log`), `npm run build` (`evidence/build-root.log`), and `node tooling/phase11-benchmark.mjs` (`evidence/benchmark.log`).  
**Reconciliation Classification:** **`PARTIALLY VERIFIED`** *(`BUNDLE_SIZE_ANALYSIS.md` matches live Phase 11.5 build/bundle measurements 100%; `BUNDLE_SIZE_REPORT.md` has minor numerical drift across 1 chunk and 10 packed tarball entries and was left unmodified per verification-only rules)*

---

## 1. Root Documentation Portal Bundle Measurements (Live Phase 11.5 Match)

Both `BUNDLE_SIZE_ANALYSIS.md` and `BUNDLE_SIZE_REPORT.md` Section 5 match live `evidence/benchmark.log` (`npm run build` + `node tooling/phase11-benchmark.mjs`):

| Artifact (`dist/assets/`) | `BUNDLE_SIZE_ANALYSIS.md` | `BUNDLE_SIZE_REPORT.md` | Live Phase 11.5 (`benchmark.log`) | Status |
| :--- | :---: | :---: | :---: | :--- |
| Primary entry (`index-Ddtg1MRF.js`) | `77,499 B` raw (`21,391 B` gz) | `77,499 B` raw (`21,391 B` gz) | `77,499 B` raw (`21,391 B` gz) | **Exact Match** |
| Initial boot JS (`8` chunks) | `685,713 B` raw (`200,685 B` gz) | `685,713 B` raw (`200,685 B` gz) | `685,713 B` raw (`200,685 B` gz) | **Exact Match** |
| Initial CSS (`index-C4b5L8Sp.css`) | `198,485 B` raw (`29,406 B` gz) | `198,485 B` raw (`29,406 B` gz) | `198,485 B` raw (`29,406 B` gz) | **Exact Match** |
| Total split JS (`31` chunks) | `2,391,231 B` raw (`480,419 B` gz) | `2,391,231 B` raw (`480,419 B` gz) | `2,391,231 B` raw (`480,419 B` gz) | **Exact Match** |

---

## 2. Package Entry & Budget Reconciliation (`24/24` Budgets Pass)

All **24** gzipped package entry/stylesheet budgets reported in `BUNDLE_SIZE_ANALYSIS.md` Section 2 and `BUNDLE_SIZE_REPORT.md` Section 2 match `evidence/check-bundles.log` (`0` discrepancies across all 24 budgeted entry points).

---

## 3. Identified Discrepancies in `BUNDLE_SIZE_REPORT.md` (`P3` Doc Drift)

The following internal chunk and `npm pack` tarball byte values in `BUNDLE_SIZE_REPORT.md` reflect earlier Phase 10/11 snapshots rather than current `evidence/check-bundles.log` and `evidence/check-tarballs.log`:

| Entry / Artifact | `BUNDLE_SIZE_REPORT.md` | Live Phase 11.5 Measurement | Delta |
| :--- | :---: | :---: | :---: |
| `packages/components/dist/interactions-6eb86abd.mjs` | `72,990 B` raw (`14,780 B` gz) | `73,005 B` raw (`14,785 B` gz) | `+15 B` raw / `+5 B` gz |
| `packages/cli/dist/src-*.mjs` | `25,014 B` raw (`7,116 B` gz) | `25,014 B` raw (`7,116 B` gz) *(chunk `src-66f11875.mjs`)* | Exact match |
| `@tessera-ui/core` tarball | `4,452 B` packed / `13,295 B` unpacked | `4,455 B` packed / `13,319 B` unpacked | `+3 B` / `+24 B` |
| `@tessera-ui/dependency-resolver` tarball | `10,830 B` packed / `42,540 B` unpacked | `10,836 B` packed / `42,605 B` unpacked | `+6 B` / `+65 B` |
| `@tessera-ui/hooks` tarball | `6,123 B` packed / `23,085 B` unpacked | `6,125 B` packed / `23,109 B` unpacked | `+2 B` / `+24 B` |
| `@tessera-ui/icons` tarball | `7,296 B` packed / `45,679 B` unpacked | `7,298 B` packed / `45,699 B` unpacked | `+2 B` / `+20 B` |
| `@tessera-ui/motion` tarball | `32,637 B` packed / `135,175 B` unpacked | `32,644 B` packed / `135,365 B` unpacked | `+7 B` / `+190 B` |
| `@tessera-ui/primitives` tarball | `65,021 B` packed / `332,321 B` unpacked | `65,107 B` packed / `332,801 B` unpacked | `+86 B` / `+480 B` |
| `@tessera-ui/project-detector` tarball | `7,829 B` packed / `31,660 B` unpacked | `7,839 B` packed / `31,743 B` unpacked | `+10 B` / `+83 B` |
| `@tessera-ui/registry-schema` tarball | `17,116 B` packed / `76,041 B` unpacked | `17,124 B` packed / `76,186 B` unpacked | `+8 B` / `+145 B` |
| `@tessera-ui/tokens` tarball | `28,071 B` packed / `135,966 B` unpacked | `28,053 B` packed / `135,993 B` unpacked | `-18 B` / `+27 B` |
| `@tessera-ui/utils` tarball | `7,776 B` packed / `26,773 B` unpacked | `7,774 B` packed / `26,801 B` unpacked | `-2 B` / `+28 B` |

*(Unchanged exact tarball matches: `@tessera-ui/cli`, `@tessera-ui/components`, `@tessera-ui/installer`, `@tessera-ui/registry`, `@tessera-ui/themes`.)*

---

## 4. Recommended Cleanup

With maintainer approval, regenerate Section 2 chunk and Section 3 tarball tables in `BUNDLE_SIZE_REPORT.md` directly from `node tooling/release-checks.mjs bundles` and `node tooling/release-checks.mjs tarballs` (and designate `BUNDLE_SIZE_ANALYSIS.md` + `tooling/release-checks.mjs` as the single automated source of truth).
