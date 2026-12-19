import { createHash, timingSafeEqual } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const DEFAULT_TRUSTED_REGISTRY_HOSTS = [
  'tessera-ui.dev',
  'registry.tessera-ui.dev',
] as const;

const ITEM_ID_REGEX = /^[a-z0-9][a-z0-9-]{0,63}$/;
const NPM_PKG_REGEX = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;
const SEMVER_STRICT_REGEX =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

export class RegistrySecurityError extends Error {
  readonly code: string;

  constructor(code: string, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'RegistrySecurityError';
    this.code = code;
  }
}

export function computeSha256(content: string | Uint8Array): string {
  return createHash('sha256').update(content).digest('hex');
}

export function verifySha256(content: string | Uint8Array, expectedHex: string): boolean {
  if (!/^[a-f0-9]{64}$/i.test(expectedHex)) {
    return false;
  }
  const actual = Buffer.from(computeSha256(content), 'hex');
  const expected = Buffer.from(expectedHex.toLowerCase(), 'hex');
  if (actual.length !== expected.length) {
    return false;
  }
  return timingSafeEqual(actual, expected);
}

export function assertValidSemver(version: string): string {
  if (!SEMVER_STRICT_REGEX.test(version)) {
    throw new RegistrySecurityError(
      'INVALID_SEMVER',
      `Invalid semver version string: "${version}"`,
    );
  }
  return version;
}

export function assertSafeItemId(id: string): string {
  if (!ITEM_ID_REGEX.test(id)) {
    throw new RegistrySecurityError(
      'UNSAFE_ITEM_ID',
      `Invalid registry item identifier "${id}". Must match ${ITEM_ID_REGEX.source}.`,
    );
  }
  return id;
}

export function assertSafePackageName(pkgName: string): string {
  const trimmed = pkgName.trim();
  if (!NPM_PKG_REGEX.test(trimmed) || trimmed.length > 214) {
    throw new RegistrySecurityError(
      'UNSAFE_PACKAGE_NAME',
      `Refusing invalid or unsafe npm package name "${pkgName}".`,
    );
  }
  return trimmed;
}

export function assertSafeRelativePath(relPath: string): string {
  if (!relPath || relPath.includes('\0')) {
    throw new RegistrySecurityError(
      'UNSAFE_PATH',
      'Path must be non-empty and free of null bytes.',
    );
  }
  if (relPath.includes('\\')) {
    throw new RegistrySecurityError(
      'UNSAFE_PATH',
      `Backslashes are not allowed in path "${relPath}".`,
    );
  }
  if (path.isAbsolute(relPath) || /^[a-zA-Z]:/.test(relPath)) {
    throw new RegistrySecurityError(
      'UNSAFE_PATH',
      `Absolute paths are prohibited in registry targets: "${relPath}".`,
    );
  }
  const normalized = path.posix.normalize(relPath);
  if (normalized === '..' || normalized.startsWith('../') || normalized.includes('/../')) {
    throw new RegistrySecurityError(
      'PATH_TRAVERSAL',
      `Path traversal detected in relative path "${relPath}".`,
    );
  }
  return normalized.replace(/^\.\//, '');
}

/**
 * Resolves a target path inside rootDir and enforces strict trailing-separator
 * directory confinement, including symlink ancestor checks when present on disk.
 */
export function assertSafeFileConfinement(rootDir: string, targetRelPath: string): string {
  const safeRel = assertSafeRelativePath(targetRelPath);
  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(resolvedRoot, safeRel);

  if (resolvedTarget !== resolvedRoot && !resolvedTarget.startsWith(resolvedRoot + path.sep)) {
    throw new RegistrySecurityError(
      'PATH_TRAVERSAL',
      `Target "${targetRelPath}" escapes project root "${resolvedRoot}".`,
    );
  }

  // If root exists on disk, check symlink resolution of nearest existing ancestor
  if (fs.existsSync(resolvedRoot)) {
    const realRoot = fs.realpathSync(resolvedRoot);
    let probe = resolvedTarget;
    while (!fs.existsSync(probe)) {
      const parent = path.dirname(probe);
      if (parent === probe) break;
      probe = parent;
    }
    if (fs.existsSync(probe)) {
      const realProbe = fs.realpathSync(probe);
      if (realProbe !== realRoot && !realProbe.startsWith(realRoot + path.sep)) {
        throw new RegistrySecurityError(
          'SYMLINK_ESCAPE',
          `Resolved ancestor "${realProbe}" escapes project root "${realRoot}".`,
        );
      }
    }
  }

  return resolvedTarget;
}

export function assertTrustedRegistryUrl(
  registryLocation: string,
  allowlist: readonly string[] = DEFAULT_TRUSTED_REGISTRY_HOSTS,
): { kind: 'local' | 'remote'; normalized: string } {
  const trimmed = registryLocation.trim();
  if (!trimmed) {
    throw new RegistrySecurityError('INVALID_REGISTRY', 'Registry location cannot be empty.');
  }

  if (/^https?:\/\//i.test(trimmed)) {
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch (err) {
      throw new RegistrySecurityError(
        'INVALID_REGISTRY_URL',
        `Malformed registry URL "${registryLocation}".`,
        { cause: err },
      );
    }
    if (parsed.protocol !== 'https:') {
      throw new RegistrySecurityError(
        'INSECURE_REGISTRY_PROTOCOL',
        `Remote registry URL must use HTTPS (received "${parsed.protocol}").`,
      );
    }
    const host = parsed.hostname.toLowerCase();
    const isAllowed = allowlist.some((allowed) => {
      const clean = allowed.toLowerCase();
      return host === clean || host.endsWith(`.${clean}`);
    });
    if (!isAllowed) {
      throw new RegistrySecurityError(
        'UNTRUSTED_REGISTRY',
        `Registry host "${host}" is not in trusted allowlist [${allowlist.join(', ')}].`,
      );
    }
    return { kind: 'remote', normalized: parsed.toString() };
  }

  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/^[a-zA-Z]:[\\/]/.test(trimmed)) {
    throw new RegistrySecurityError(
      'UNSUPPORTED_REGISTRY_SCHEME',
      `Unsupported registry URI scheme in "${registryLocation}".`,
    );
  }

  return { kind: 'local', normalized: path.resolve(trimmed) };
}

const UNSAFE_TEMPLATE_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /\b(?:node:)?child_process\b/,
    reason: 'Registry UI source cannot import child_process',
  },
  { pattern: /\beval\s*\(/, reason: 'Registry UI source cannot call eval()' },
  {
    pattern: /\bnew\s+Function\s*\(/,
    reason: 'Registry UI source cannot construct dynamic functions',
  },
];

export function scanSourceForUnsafePatterns(source: string, filename = 'unknown'): string[] {
  const findings: string[] = [];
  for (const rule of UNSAFE_TEMPLATE_PATTERNS) {
    if (rule.pattern.test(source)) {
      findings.push(`${filename}: ${rule.reason}`);
    }
  }
  return findings;
}
