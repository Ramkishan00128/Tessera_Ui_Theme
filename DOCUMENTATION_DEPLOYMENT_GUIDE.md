# Documentation Deployment Guide — Tessera UI

---

## 1. Build & Regenerate Pipeline

Before building static assets for deployment, regenerate documentation JSON artifacts from workspace TypeScript AST sources and the static registry catalog:

```bash
# 1. Regenerate 113-item static /registry/ manifests (only needed if registry/components changed)
npm run build:registry

# 2. Extract TS AST exports, props, & coverage JSON into src/generated/
npm run build:docs-data

# 3. Build theme CSS assets + static root documentation portal (outputs ./dist)
npm run build

# OR build standalone @tessera-ui/docs workspace app (outputs ./apps/docs/dist)
npm run build --workspace=@tessera-ui/docs
```

---

## 2. Local Verification Commands

```bash
# Full monorepo production builds (20 Turbo tasks)
npm run build:all

# TypeScript typechecking across all workspaces & apps (34 tasks)
npm run typecheck

# ESLint, formatting check on Phase 10 files, and full Vitest suite (33 files / 161 tests)
npm run lint:code
npm run test

# Start local dev server on port 3000
npm run dev
```

---

## 3. Static Hosting Deployment Notes

- Both `/dist` and `/apps/docs/dist` are pure static SPAs (`index.html` + chunked CSS/JS ESM bundles) compatible with Vercel, Netlify, Cloudflare Pages, GitHub Pages, or Cloud Run static nginx serving.
- No server-side runtime API, database, or code execution endpoint is required: JSX live editing runs deterministically in the browser via `evaluateSafeJsx`, and documentation metadata is statically bundled in `src/generated/*.json`.
- **Current Environment Status**: Verified in local development (`npm run dev` on port `3000`) and verified via production Vite builds (`dist/` & `apps/docs/dist/`); no external cloud deployment has been executed from this sandbox.
