# CLI & Registry Security Report

Every layer of the Tessera UI registry and CLI enforces defense-in-depth protections implemented in `@tessera-ui/registry-schema` (`packages/registry-schema/src/security.ts`) and `@tessera-ui/installer`.

## 1. Controls Implemented

1. **Path Traversal & Symlink Escape Confinement (`assertSafeFileConfinement`)**:
   - Rejects null bytes, backslashes, Windows drive letters, absolute paths, and `..` segments in `assertSafeRelativePath()`.
   - Resolves `path.resolve(rootDir, safeRel)` and verifies strict prefix containment using `resolvedRoot + path.sep`.
   - Walks existing ancestor directories with `fs.realpathSync()` to block symlink escapes outside the target workspace.
2. **SHA-256 Integrity Verification (`verifySha256`)**:
   - Every registry file manifest carries a 64-character SHA-256 digest checked during registry loading, pre-write installation planning, post-write disk verification, and `.tessera/lock.json` audits (`validate`).
   - Digest comparison uses constant-time `crypto.timingSafeEqual`.
3. **Trusted Registry URL Allowlist (`assertTrustedRegistryUrl`)**:
   - Remote registries must use `https:` (HTTP and custom URI schemes like `ftp:` or `file:` are rejected) and match `trustedRegistries` (`tessera-ui.dev`, `registry.tessera-ui.dev` by default).
4. **Safe Package Manager Execution (`assertSafePackageName`)**:
   - All external npm package names are validated against strict npm naming syntax (`/^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/`) before invoking package managers via `execFileSync` (`shell: false`).
5. **Non-Executable Registry Payloads & Source Scanning**:
   - `RegistryFileManifestSchema` requires `executable: z.literal(false)`.
   - `scanSourceForUnsafePatterns()` blocks `child_process`, `eval()`, and `new Function(` inside registry templates.
   - Downloaded component files are never imported or executed by the CLI process.

## 2. Verification Coverage

- Automated unit security tests in `packages/registry-schema/tests/schema.test.ts` verify path traversal rejection, symlink confinement, shell-injection package name rejection, HTTP/untrusted host rejection, constant-time SHA-256 mismatch detection, and unsafe source scanning.
