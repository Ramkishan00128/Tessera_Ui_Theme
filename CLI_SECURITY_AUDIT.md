# CLI & Installer Security Audit — Tessera UI

**Target Modules:** `packages/registry-schema/src/security.ts`, `packages/installer/src/engine.ts`, `packages/installer/src/css-wiring.ts`, `packages/cli/src/index.ts`, `packages/cli/src/migrate.ts`

---

## 1. Security Controls Verified (**Verified**)

| Control | Implementation | Verification Evidence |
| :--- | :--- | :--- |
| **Filesystem & Symlink Confinement** | `assertSafeFileConfinement(rootDir, relativePath)` canonicalizes symlinks (`fs.realpathSync`) on existing parents/targets and rejects any path escaping `rootDir` or pointing through external symlinks. Enforced across `initTesseraProject`, `planInstallation`, `executeInstallation`, `readLockfile`, `validateProjectInstallation`, `wireCssEntrypoint`, `runDoctorChecks`, and `runMigrations`. | `tests/security/phase11-security.test.tsx` proves symlinked `src/evil.css`, symlinked `tessera.config.json`, and symlinked `.tsx` migration files never leak or overwrite targets outside project root. |
| **Migration Traversal Hardening** | `walkSourceFiles` in `packages/cli/src/migrate.ts` explicitly skips `entry.isSymbolicLink()` and verifies `assertSafeFileConfinement` on every source file, `tessera.json`, `tessera.config.json`, and `package.json`. | **Verified** via negative symlink test in `phase11-security.test.tsx`. |
| **Strict Subprocess Execution** | Package manager execution (`execFileSync`) uses fixed argument arrays with zero shell interpolation (`shell: false` default). | **Verified** via code inspection + `packages/cli/tests/cli.test.ts`. |
| **Manifest SHA-256 & URL Trust Policy** | `assertTrustedRegistryUrl` + SHA-256 file digest checks before writing registry files into consumer trees. | **Verified** via `packages/registry-schema/tests/schema.test.ts` and `packages/installer/tests/installer.test.ts`. |

---

## 2. Diagnostic Behavior on Tampered Projects

- When `tessera.config.json` or `tessera.json` fails confinement, `validateProjectInstallation` returns `{ ok: false, issues: [{ code: 'UNSAFE_FILE_CONFINEMENT', ... }] }`, `runDoctorChecks` returns `{ ok: false }`, and `executeInstallation` aborts before writing any files or invoking `esbuild`.
