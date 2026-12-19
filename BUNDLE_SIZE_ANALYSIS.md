# Bundle Size Analysis — Tessera UI

**Verification Basis:** `npm run check:bundles` (`tooling/release-checks.mjs`) + `node tooling/phase11-benchmark.mjs` (`zlib.gzipSync` level 9).

---

## 1. Initial Boot Chunks — Root Documentation Portal (`dist/assets/`)

Only **8** JS chunks + 1 CSS file are referenced in `dist/index.html` on initial page load:

| Chunk | Raw Bytes | Gzip Bytes | Role |
| :--- | ---: | ---: | :--- |
| `index-Ddtg1MRF.js` | 77,499 B | 21,391 B | App shell + Overview route |
| `react-vendor-CxKS31mM.js` | 398,972 B | 119,712 B | `react` + `react-dom` runtime |
| `themes-tokens-DxmwOCek.js` | 147,492 B | 40,647 B | OKLCH tokens + 17 theme presets + CSS serializer |
| `icons-jpHS8cDH.js` | 44,085 B | 12,055 B | Icon primitives & Lucide icon wrappers |
| `src-D7CHEXvI.js` | 10,070 B | 3,604 B | Shared `@tessera-ui/motion` CSS-tier primitives |
| `Button-Cku74KIK.js` | 4,825 B | 1,815 B | Shared interactive button chunk |
| `preload-helper-DdBB-4Xk.js` | 1,717 B | 883 B | Vite modulepreload helper |
| `rolldown-runtime-Dd404Og2.js` | 1,053 B | 578 B | Rolldown runtime helpers |
| **Total Initial Boot JS** | **685,713 B** | **200,685 B** | Loaded on initial boot |
| `index-C4b5L8Sp.css` | 198,485 B | 29,406 B | Compiled Tailwind v4 + Tessera CSS |

Heavy views and data remain completely deferred in async chunks (`docs-api-json` `541,650 B` raw / `43,550 B` gzip, `docs-registry-json` `371,360 B` raw / `32,680 B` gzip, `PlaygroundEngine` `225,390 B` raw / `52,610 B` gzip, `motion-vendor` `129,070 B` raw / `42,590 B` gzip, `ThemeStudio` `122,340 B` raw / `21,650 B` gzip).

---

## 2. Public NPM Package Budgets & Tree-Shaking Checks (**Verified**)

All **24** budget assertions in `tooling/release-checks.mjs` passed cleanly after Phase 11 hardening:

| Artifact | Raw Bytes | Gzip Bytes | Budget (Gzip) | Status |
| :--- | ---: | ---: | ---: | :--- |
| `packages/utils/dist/index.mjs` | 6,553 B | 2,336 B | 3,000 B | **Verified** |
| `packages/tokens/dist/index.mjs` | 29,254 B | 7,697 B | 10,000 B | **Verified** |
| `packages/themes/dist/index.mjs` | 79,894 B | 15,351 B | 18,000 B | **Verified** |
| `packages/icons/dist/index.mjs` | 14,724 B | 2,680 B | 10,000 B | **Verified** |
| `packages/hooks/dist/index.mjs` | 6,561 B | 1,929 B | 6,000 B | **Verified** |
| `packages/core/dist/index.mjs` | 2,902 B | 1,247 B | 4,000 B | **Verified** |
| `packages/primitives/dist/index.mjs` | 5,528 B | 1,511 B | 2,500 B | **Verified** |
| `packages/motion/dist/index.mjs` *(entry)* | 591 B | 354 B | 10,000 B | **Verified** |
| `packages/motion/dist/framer.mjs` | 2,721 B | 1,001 B | 3,000 B | **Verified** |
| `packages/motion/dist/gsap.mjs` | 3,629 B | 1,543 B | 3,000 B | **Verified** |
| `packages/components/dist/badge.mjs` | 1,108 B | 534 B | 1,500 B | **Verified** |
| `packages/components/dist/button.mjs` | 6,865 B | 2,062 B | 4,500 B | **Verified** |
| `packages/components/dist/input.mjs` | 3,577 B | 1,196 B | 3,500 B | **Verified** |
| `packages/components/dist/dialog.mjs` | 2,508 B | 719 B | 3,000 B | **Verified** |
| `packages/components/dist/tabs.mjs` | 3,418 B | 1,194 B | 3,000 B | **Verified** |
| `packages/components/dist/form-field.mjs` | 109 B | 106 B | 3,000 B | **Verified** |
| `packages/components/dist/spotlight-card.mjs` | 2,229 B | 879 B | 2,500 B | **Verified** |
| `packages/components/dist/data-table.mjs` | 73 B | 86 B | 1,500 B | **Verified** |
| `packages/components/dist/charts.mjs` | 319 B | 233 B | 1,500 B | **Verified** |
| `packages/components/dist/signature.mjs` | 674 B | 300 B | 1,500 B | **Verified** |
| `packages/components/dist/rhf.mjs` | 894 B | 473 B | 1,500 B | **Verified** |
| `packages/components/dist/index.mjs` *(barrel)* | 72,481 B | 15,695 B | 32,000 B | **Verified** |
| `packages/components/dist/styles.css` | 154,022 B | 18,766 B | 22,000 B | **Verified** |
| `packages/cli/dist/index.mjs` *(entry)* | 340 B | 264 B | 12,000 B | **Verified** |

Optional peer isolation also passed (`framer-motion` / `motion/react` and `react-hook-form` are completely excluded from default component entry bundles).
