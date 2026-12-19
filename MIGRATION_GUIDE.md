# Migration Guide — Tessera UI

Tessera UI includes a built-in, non-destructive `tessera-ui migrate` CLI engine (`@tessera-ui/cli`) that previews upgrades in **safe dry-run mode by default** and writes changes only when `--apply` is passed.

---

## 1. Using `tessera-ui migrate`

```bash
# List available migrations
npx tessera-ui migrate --list

# Preview planned changes without modifying any files (default dry-run)
npx tessera-ui migrate

# Apply migrations to disk
npx tessera-ui migrate --apply

# Run a single specific migration
npx tessera-ui migrate --migration v1-config-to-v2 --apply
```

---

## 2. Available Automated Migrations

### `v1-config-to-v2` — Legacy `tessera.json` to `tessera.config.json` (Schema `2.0.0`)
- Reads legacy `tessera.json` (`0.x` / CLI v1), maps legacy theme `"architect"` to `"modern-light"`, preserves custom `aliases`, `distributionMode`, `stylingMode`, `motionMode`, and `registries`, and writes `tessera.config.json` (`schemaVersion: "2.0.0"`).
- Leaves legacy `tessera.json` intact as a non-destructive reference until you verify and delete it.

### `rhf-subpath-import` — Isolate `RhfFormField` to `@tessera-ui/components/rhf`
- Prior to Phase 9 hardening, importing `RhfFormField` from `@tessera-ui/components` caused bundlers to resolve optional peer `react-hook-form` even for applications not using React Hook Form.
- `RhfFormField` is now exported exclusively from `@tessera-ui/components/rhf` (while `createZodResolver` remains available on both `@tessera-ui/components` and `@tessera-ui/components/rhf`).
- **Before:**
  ```tsx
  import { Button, RhfFormField } from '@tessera-ui/components';
  ```
- **After (`tessera-ui migrate --apply`):**
  ```tsx
  import { Button } from '@tessera-ui/components';
  import { RhfFormField } from '@tessera-ui/components/rhf';
  ```

### `react19-compat-audit` — React `>=19.0.0` Peer Requirement
- Scans `package.json` and warns if `react` is pinned to `18.x`.
- Upgrade React before installing compiled npm packages:
  ```bash
  npm install react@^19.0.0 react-dom@^19.0.0
  ```
