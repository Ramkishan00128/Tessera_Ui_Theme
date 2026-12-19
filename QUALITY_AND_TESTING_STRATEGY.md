# Quality & Testing Strategy — Tessera UI

Tessera UI treats correctness across **accessibility, SSR/RSC hydration, visual styling modes (Tailwind vs. Standalone CSS), and bundle size** as automated release gates.

---

## 1. Testing Pyramid & Tooling Stack

| Layer | Scope | Tooling | Execution Trigger |
| :--- | :--- | :--- | :--- |
| **Static Analysis** | Type safety (`tsc --noEmit`), lint rules, forbidden monorepo imports, circular dep check | TypeScript 7, ESLint, `madge` / `publint` | Every PR & pre-commit |
| **Token & Contrast Checks** | OKLCH contrast ratios (WCAG AA >= 4.5:1), DTCG schema validity | Custom `@tessera-ui/tokens` validator | `build:tokens` |
| **Unit & Hook Tests** | State machines, `Presence`, `useControllableState`, `tv()`, AST rewriter | Vitest + React Testing Library | Every PR |
| **Component A11y Audits** | ARIA roles, states, `vitest-axe` violation checks across all variants | Vitest + `vitest-axe` | Every PR |
| **E2E Keyboard & Focus** | Real browser focus trap, Escape layering, pointer+keyboard parity, motion exit | Playwright + `@axe-core/playwright` | Every PR |
| **Visual Regression** | Light, Dark, `high-contrast`, RTL (`dir="rtl"`), `forced-colors` | Playwright screenshot diffs | Release / UI PRs |
| **Distribution Matrix** | Copy-paste CLI into fresh Vite (TW4), Vite (Pure CSS), and Next.js (RSC) fixtures | Ephemeral CLI harness + `publint` + `arethetypeswrong` | Every PR touching `cli`/`registry` |
| **Bundle & Perf Budgets** | Gzipped KB per component subpath + zero `motion` leak in core chunk | `size-limit` / Rollup visualizer | Every PR |

---

## 2. Critical Verification Scenarios

### 2.1 Zero-JS-Animation & Reduced Motion Verification
Every overlay (`Dialog`, `Drawer`, `Popover`, `Toast`, `Tooltip`) runs under three Playwright test matrices:
1. **Tier 1 CSS Only:** Verify enter & exit animations complete and DOM unmounts cleanly with zero `motion` package installed.
2. **Tier 2 Framer Adapter:** Verify `LazyMotion` loads asynchronously and interruptible open->close->open toggles never leave orphaned portals.
3. **`prefers-reduced-motion: reduce`:** Verify instant mount/unmount with zero stuck `opacity: 0` or `pointer-events: none` backdrops.

### 2.2 SSR & React Server Components Verification
The `apps/test-harness/fixture-nextjs-rsc` test suite asserts:
- Zero React hydration warnings when rendering RSC-safe components (`Card`, `Badge`, `Stack`, `Text`, `Table`) inside Server Components.
- Interactive client components (`Dialog`, `Tabs`) successfully accept Server Component children without serialization errors.
- Zero FOUC on initial SSR HTML response with `data-theme` set before hydration.

### 2.3 Dual-Styling Parity Verification
The `fixture-tw4` (Tailwind v4) and `fixture-css` (no Tailwind installed) fixtures render identical component kitchen-sink pages and compare computed styles (`height`, `padding`, `borderRadius`, `color`, `backgroundColor`) to verify zero visual drift between styling modes.

### 2.4 Package Export & Registry Integrity
- **`publint` & `@arethetypeswrong/cli`:** Validate every package's `exports` map, ESM/CJS resolution, and `.d.ts` files before publishing.
- **Registry Roundtrip Test:** Build registry JSON -> run `tessera add --all` into an empty temp app -> run `tsc --noEmit` + `vite build`. Zero manual fixes permitted.

---

## 3. Bundle Size Budgets

| Artifact | Max Gzipped Size |
| :--- | :--- |
| `@tessera-ui/tokens` + `architect.css` | <= 2.5 KB |
| `@tessera-ui/motion` (core without Framer) | <= 1.8 KB |
| `@tessera-ui/components/button` | <= 2.5 KB |
| `@tessera-ui/components/dialog` (incl. primitives) | <= 6.5 KB |
| `@tessera-ui/motion/framer` (lazy chunk) | <= 16.0 KB |
