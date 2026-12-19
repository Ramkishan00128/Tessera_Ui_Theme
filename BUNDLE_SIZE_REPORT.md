# Bundle Size Report — Tessera UI

All measurements below were captured directly from compiled `dist/` ESM artifacts using `node tooling/release-checks.mjs bundles` (`zlib.gzipSync` level 9) and `esbuild` tree-shaking bundling checks.

---

## 1. Key Optimization Outcomes

- **`@tessera-ui/components/signature` (`signature-6005b9db.mjs`)**: Previously **367 KB** due to static bundling of `framer-motion` inside `MorphingContainer.tsx`. Replaced with client-only dynamic `import('motion/react')` fallback and externalized `motion` / `motion/react` / `gsap` in `tsdown.config.ts`. Measured size dropped to **25,591 B raw (6,094 B gzip)** — a **~93% size reduction**.
- **`@tessera-ui/components` root barrel (`index.mjs`)**: Removed static re-export of `RhfFormField` (which pulled `react-hook-form`) and extracted zero-dependency `createZodResolver` into `zod-resolver.ts`. `RhfFormField` lives cleanly on `@tessera-ui/components/rhf`.

---

## 2. Measured Entry Point & Chunk Sizes

| Entry Point / Artifact | Raw Size (Bytes) | Gzip Size (Bytes) | Budget (Gzip) | Status |
| :--- | ---: | ---: | ---: | :--- |
| `packages/utils/dist/index.mjs` | 6,553 B | 2,336 B | 3,000 B | Pass |
| `packages/tokens/dist/index.mjs` | 29,254 B | 7,697 B | 10,000 B | Pass |
| `packages/themes/dist/index.mjs` | 79,894 B | 15,351 B | 18,000 B | Pass |
| `packages/icons/dist/index.mjs` | 14,724 B | 2,680 B | 10,000 B | Pass |
| `packages/hooks/dist/index.mjs` | 6,561 B | 1,929 B | 6,000 B | Pass |
| `packages/core/dist/index.mjs` | 2,902 B | 1,247 B | 4,000 B | Pass |
| `packages/primitives/dist/index.mjs` | 5,528 B | 1,511 B | 2,500 B | Pass |
| `packages/motion/dist/index.mjs` *(barrel)* | 591 B | 354 B | 10,000 B | Pass |
| `packages/motion/dist/src-26426ad1.mjs` *(core chunk)* | 29,842 B | 7,233 B | — | Measured |
| `packages/motion/dist/framer.mjs` | 2,721 B | 1,001 B | 3,000 B | Pass |
| `packages/motion/dist/gsap.mjs` | 3,629 B | 1,543 B | 3,000 B | Pass |
| `packages/components/dist/badge.mjs` | 1,108 B | 534 B | 1,500 B | Pass |
| `packages/components/dist/button.mjs` | 6,865 B | 2,062 B | 4,500 B | Pass |
| `packages/components/dist/input.mjs` | 3,577 B | 1,196 B | 3,500 B | Pass |
| `packages/components/dist/dialog.mjs` | 2,508 B | 719 B | 3,000 B | Pass |
| `packages/components/dist/tabs.mjs` | 3,418 B | 1,194 B | 3,000 B | Pass |
| `packages/components/dist/form-field.mjs` | 109 B | 106 B | 3,000 B | Pass |
| `packages/components/dist/spotlight-card.mjs` | 2,229 B | 879 B | 2,500 B | Pass |
| `packages/components/dist/rhf.mjs` | 894 B | 473 B | 1,500 B | Pass |
| `packages/components/dist/data-table.mjs` *(entry)* | 73 B | 86 B | 1,500 B | Pass |
| `packages/components/dist/DataTable-cb7c5f95.mjs` *(chunk)* | 30,616 B | 6,888 B | — | Measured |
| `packages/components/dist/charts.mjs` *(entry)* | 319 B | 233 B | 1,500 B | Pass |
| `packages/components/dist/charts-00d33c61.mjs` *(chunk)* | 35,074 B | 6,962 B | — | Measured |
| `packages/components/dist/signature.mjs` *(entry)* | 674 B | 300 B | 1,500 B | Pass |
| `packages/components/dist/signature-6005b9db.mjs` *(chunk)* | 25,591 B | 6,094 B | — | Measured |
| `packages/components/dist/interactions-6eb86abd.mjs` *(chunk)* | 72,990 B | 14,780 B | — | Measured |
| `packages/components/dist/index.mjs` *(barrel)* | 72,481 B | 15,695 B | 32,000 B | Pass |
| `packages/components/dist/styles.css` *(full stylesheet)* | 154,022 B | 18,766 B | 22,000 B | Pass |
| `packages/cli/dist/index.mjs` *(entry)* | 340 B | 264 B | 12,000 B | Pass |
| `packages/cli/dist/src-*.mjs` *(CLI chunk)* | 25,014 B | 7,116 B | — | Measured |

---

## 3. Tarball Packed & Unpacked Footprint (`npm pack --dry-run --json`)

| Package | File Count | Packed Size (.tgz) | Unpacked Size |
| :--- | ---: | ---: | ---: |
| `@tessera-ui/cli` | 10 | 21,496 B | 80,913 B |
| `@tessera-ui/components` | 183 | 313,122 B | 1,554,858 B |
| `@tessera-ui/core` | 6 | 4,452 B | 13,295 B |
| `@tessera-ui/dependency-resolver` | 6 | 10,830 B | 42,540 B |
| `@tessera-ui/hooks` | 6 | 6,123 B | 23,085 B |
| `@tessera-ui/icons` | 6 | 7,296 B | 45,679 B |
| `@tessera-ui/installer` | 6 | 23,263 B | 87,990 B |
| `@tessera-ui/motion` | 17 | 32,637 B | 135,175 B |
| `@tessera-ui/primitives` | 66 | 65,021 B | 332,321 B |
| `@tessera-ui/project-detector` | 6 | 7,829 B | 31,660 B |
| `@tessera-ui/registry` | 245 | 509,337 B | 3,036,292 B |
| `@tessera-ui/registry-schema` | 6 | 17,116 B | 76,041 B |
| `@tessera-ui/themes` | 24 | 54,268 B | 311,277 B |
| `@tessera-ui/tokens` | 9 | 28,071 B | 135,966 B |
| `@tessera-ui/utils` | 6 | 7,776 B | 26,773 B |

---

## 4. Tree-Shaking & Optional Dependency Isolation Proof

Automated `esbuild` bundling (`minify: true`, `treeShaking: true`) on `@tessera-ui/components/button` alone outputs `< 8.5 KB` gzipped (even with its transitive `@tessera-ui/*` helpers inlined) and excludes `DataTable`, `BarChart`, `SpotlightCard`, `framer-motion`, `gsap`, and `react-hook-form`.

---

## 5. Phase 11 Documentation Portal Code-Splitting (`dist/`)

Measured via `node tooling/phase11-benchmark.mjs` after splitting `/src/docs/data.ts` into `coverage.ts`, `registryData.ts`, and `apiReferenceData.ts`, converting all 8 secondary routes and `SearchDialog` to `React.lazy()`, and configuring `manualChunks` in `vite.config.ts`:

- **Initial Boot JS (`8` preloaded chunks in `dist/index.html`):** Dropped from **~3,100 KB** single-bundle baseline to **685,713 B raw (200,685 B gzip)** — a **~77.9% raw initial boot JS reduction**.
- **Primary Entry Chunk (`index-*.js`):** **77,499 B raw (21,391 B gzip)**.
- **Initial CSS Payload:** **198,485 B raw (29,406 B gzip)**.
- **Total Multi-Chunk Build (`31` chunks):** **2,391,231 B raw (480,419 B gzip)**, isolating heavy JSON manifests (`docs-api-json`, `docs-registry-json`), `motion-vendor`, `react-vendor`, and `icons` so routes fetch data on demand.
