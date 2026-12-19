import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  REGISTRY_SCHEMA_VERSION,
  RegistryIndexV2Schema,
  RegistryItemManifestSchema,
  assertSafeFileConfinement,
  computeManifestChecksum,
  scanSourceForUnsafePatterns,
  verifySha256,
  type RegistryCategory,
  type RegistryChannel,
  type RegistryIndexEntry,
  type RegistryIndexV2,
  type RegistryItemManifest,
} from '@tessera-ui/registry-schema';
import { generateRegistryCatalog } from './catalog.ts';

export interface LoadedRegistry {
  sourceDir?: string;
  index: RegistryIndexV2;
  manifestsById: Map<string, RegistryItemManifest[]>;
}

export function findWorkspaceRoot(startDir: string = process.cwd()): string | null {
  let current = path.resolve(startDir);
  for (let i = 0; i < 8; i += 1) {
    const pkgPath = path.join(current, 'package.json');
    const componentsDir = path.join(current, 'packages/components/src');
    if (fs.existsSync(pkgPath) && fs.existsSync(componentsDir)) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return null;
}

export function findStaticRegistryDir(startDir: string = process.cwd()): string | null {
  let current = path.resolve(startDir);
  for (let i = 0; i < 8; i += 1) {
    const candidate = path.join(current, 'registry');
    if (fs.existsSync(path.join(candidate, 'index.json'))) {
      return candidate;
    }
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return null;
}

export function writeStaticRegistry(outputDir: string, workspaceRoot: string): LoadedRegistry {
  const { manifests, index } = generateRegistryCatalog(workspaceRoot);
  const absOut = path.resolve(outputDir);
  fs.mkdirSync(absOut, { recursive: true });

  // Write schemas/
  const schemasDir = path.join(absOut, 'schemas');
  fs.mkdirSync(schemasDir, { recursive: true });
  fs.writeFileSync(
    path.join(schemasDir, 'registry-item.schema.json'),
    `${JSON.stringify(
      {
        $schema: 'https://json-schema.org/draft/2020-12/schema',
        title: 'Tessera UI Registry Item Manifest v2.0.0',
        schemaVersion: REGISTRY_SCHEMA_VERSION,
        required: ['schemaVersion', 'id', 'name', 'category', 'type', 'version', 'files'],
      },
      null,
      2,
    )}\n`,
    'utf8',
  );

  // Write presets/
  const presetsDir = path.join(absOut, 'presets');
  fs.mkdirSync(presetsDir, { recursive: true });
  for (const preset of index.presets) {
    fs.writeFileSync(
      path.join(presetsDir, `${preset.id}.json`),
      `${JSON.stringify(preset, null, 2)}\n`,
      'utf8',
    );
  }

  const manifestsById = new Map<string, RegistryItemManifest[]>();

  for (const manifest of manifests) {
    // Security scan all emitted source files before writing
    for (const file of manifest.files) {
      if (!verifySha256(file.content, file.sha256)) {
        throw new Error(`Checksum mismatch during registry generation for ${manifest.id}/${file.path}`);
      }
      const findings = scanSourceForUnsafePatterns(file.content, `${manifest.id}/${file.path}`);
      if (findings.length > 0) {
        throw new Error(`Security scan blocked registry write: ${findings.join('; ')}`);
      }
    }

    const folder =
      manifest.type === 'theme'
        ? 'themes'
        : manifest.type === 'animation'
          ? 'animations'
          : manifest.type === 'block'
            ? 'blocks'
            : 'components';

    const manifestRelPath = `${folder}/${manifest.id}/${manifest.version}.json`;
    const manifestAbsPath = assertSafeFileConfinement(absOut, manifestRelPath);
    fs.mkdirSync(path.dirname(manifestAbsPath), { recursive: true });
    fs.writeFileSync(manifestAbsPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

    // Also write latest alias file `<folder>/<id>/latest.json` for stable
    if (manifest.channel === 'stable' && manifest.version === '1.0.0') {
      const latestAbs = assertSafeFileConfinement(absOut, `${folder}/${manifest.id}/latest.json`);
      fs.writeFileSync(latestAbs, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    }

    const list = manifestsById.get(manifest.id) ?? [];
    list.push(manifest);
    manifestsById.set(manifest.id, list);
  }

  fs.writeFileSync(path.join(absOut, 'index.json'), `${JSON.stringify(index, null, 2)}\n`, 'utf8');

  return { sourceDir: absOut, index, manifestsById };
}

export function loadRegistryFromDisk(registryDir: string): LoadedRegistry {
  const absDir = path.resolve(registryDir);
  const indexPath = assertSafeFileConfinement(absDir, 'index.json');
  if (!fs.existsSync(indexPath)) {
    throw new Error(`Registry index.json not found at "${indexPath}".`);
  }

  const rawIndex = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  const index = RegistryIndexV2Schema.parse(rawIndex);
  const manifestsById = new Map<string, RegistryItemManifest[]>();

  for (const entry of index.items) {
    const loadedVersions: RegistryItemManifest[] = [];
    for (const [version, versionMeta] of Object.entries(entry.versions)) {
      const manifestAbs = assertSafeFileConfinement(absDir, versionMeta.manifestPath);
      const rawManifest = JSON.parse(fs.readFileSync(manifestAbs, 'utf8'));
      const manifest = RegistryItemManifestSchema.parse(rawManifest);

      const expectedChecksum = manifest.checksum ?? computeManifestChecksum(manifest);
      if (expectedChecksum !== versionMeta.checksum) {
        throw new Error(
          `Registry manifest checksum mismatch for ${entry.id}@${version}. Expected ${versionMeta.checksum}, got ${expectedChecksum}.`,
        );
      }

      for (const file of manifest.files) {
        if (!verifySha256(file.content, file.sha256)) {
          throw new Error(
            `Registry file SHA-256 verification failed for ${entry.id}@${version}:${file.path}`,
          );
        }
      }

      loadedVersions.push(manifest);
    }
    manifestsById.set(entry.id, loadedVersions);
  }

  return { sourceDir: absDir, index, manifestsById };
}

export function loadDefaultRegistry(preferredRegistryDir?: string): LoadedRegistry {
  if (preferredRegistryDir) {
    const resolved = path.resolve(preferredRegistryDir);
    if (fs.existsSync(path.join(resolved, 'index.json'))) {
      return loadRegistryFromDisk(resolved);
    }
  }

  const staticDir = findStaticRegistryDir();
  if (staticDir) {
    return loadRegistryFromDisk(staticDir);
  }

  const bundledDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../registry');
  if (fs.existsSync(path.join(bundledDir, 'index.json'))) {
    return loadRegistryFromDisk(bundledDir);
  }

  const wsRoot = findWorkspaceRoot();
  if (wsRoot) {
    const { manifests, index } = generateRegistryCatalog(wsRoot);
    const manifestsById = new Map<string, RegistryItemManifest[]>();
    for (const m of manifests) {
      const list = manifestsById.get(m.id) ?? [];
      list.push(m);
      manifestsById.set(m.id, list);
    }
    return { index, manifestsById };
  }

  throw new Error(
    'Unable to locate static Tessera registry (/registry/index.json) or monorepo sources.',
  );
}

export interface SearchRegistryOptions {
  category?: RegistryCategory;
  channel?: RegistryChannel;
  type?: RegistryIndexEntry['type'];
}

export function searchRegistry(
  index: RegistryIndexV2,
  query: string,
  options: SearchRegistryOptions = {},
): RegistryIndexEntry[] {
  const normalizedQuery = query.trim().toLowerCase();
  return index.items.filter((entry) => {
    if (options.category && entry.category !== options.category) return false;
    if (options.channel && entry.channel !== options.channel) return false;
    if (options.type && entry.type !== options.type) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      entry.id,
      entry.name,
      entry.description,
      entry.category,
      ...entry.aliases,
      ...entry.tags,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function getRegistryItemManifest(
  registry: LoadedRegistry,
  rawId: string,
  version?: string,
): RegistryItemManifest | null {
  const canonicalId = registry.index.aliasMap[rawId] ?? rawId;
  const versions = registry.manifestsById.get(canonicalId);
  if (!versions || versions.length === 0) return null;
  if (version) {
    return versions.find((v) => v.version === version) ?? null;
  }
  return versions.find((v) => v.channel === 'stable') ?? versions[0] ?? null;
}
