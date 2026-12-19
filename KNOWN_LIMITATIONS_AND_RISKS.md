# Known Limitations and Risks — Tessera UI

This register transparently documents every remaining architectural, tooling, and environment boundary discovered during Phase 11.

| Category | Item / Risk | Impact | Mitigation / Next Action |
| :--- | :--- | :--- | :--- |
| **Browser & Telemetry** | **No Headless Chromium / Playwright / Lighthouse Binary in Container** | Core Web Vitals (LCP, INP, CLS), real compositor frame rates, and visual screenshot diffs are **Not verified** in a live browser engine here. | Add Playwright + `@axe-core/playwright` + Lighthouse CI job in a browser-enabled runner during release staging. |
| **Live Hosting Headers** | **Static `/public/_headers` Platform Support** | Cloud Run / generic Node static servers do not automatically parse `_headers` (used natively by Cloudflare Pages / Netlify), meaning `X-Content-Type-Options`, `HSTS`, and `frame-ancestors` HTTP headers require proxy/server config on Cloud Run. | Mirror `/public/_headers` directives in the Cloud Run / reverse-proxy Nginx or Express layer on deployment; HTML `<meta>` CSP already protects document parsing. |
| **Lockfile Consistency** | **No Committed `package-lock.json` (`bun.lock` present)** | GitHub Actions `npm ci` requires `package-lock.json`; workflows now safely fall back to `npm install --no-audit --no-fund`. | Generate and commit a canonical `package-lock.json` before enabling strict `npm ci` caching in CI. |
| **Documentation Metrics** | **`form-context` Classified `incomplete`; 2 Blocks Without Package Exports** | `docs-coverage.json` accurately flags 1 incomplete item (`form-context`) and 2 blocks (`analytics-bento`, `auth-card`) without npm package exports. | Optionally migrate `form-context` manifest type to `utility` in a future registry revision if desired, and preserve honest AST checks. |
| **React Peer Floor** | **Requires React `>=19.0.0`** | React 18 apps cannot consume `@tessera-ui/components` without upgrading React (`ref`-as-prop API). | Documented clearly in peerDependencies and flagged automatically by `tessera-ui migrate` (`react19-compat-audit`). |
| **Registry Publish Status** | **Not Yet Published to Public npm** | Consumers cannot run `npm install @tessera-ui/components` from public npm until maintainers merge a release PR. | Execute maintainer-approved release workflow in `.github/workflows/release.yml` when ready. |
