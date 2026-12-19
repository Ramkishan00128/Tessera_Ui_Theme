import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  RegistryItemSchema,
  buildRegistryIndex,
  createRegistryFile,
  findWorkspaceRoot,
  getRegistryItemManifest,
  loadRegistryFromDisk,
  resolveRegistryGraph,
  searchRegistry,
  writeStaticRegistry,
  type RegistryItem,
} from '../src/index.ts';

function makeItem(name: string, deps: string[] = []): RegistryItem {
  return RegistryItemSchema.parse({
    name,
    version: '0.1.0',
    category: 'actions',
    registryDependencies: deps,
    files: [
      createRegistryFile(`${name}.tsx`, `ui/${name}.tsx`, `export const ${name} = () => null;`),
    ],
  });
}

describe('@tessera-ui/registry', () => {
  it('resolves transitive registryDependencies in topological order', () => {
    const catalog = new Map<string, RegistryItem>([
      ['slot', makeItem('slot')],
      ['button', makeItem('button', ['slot'])],
      ['dialog', makeItem('dialog', ['button'])],
    ]);

    const ordered = resolveRegistryGraph(['dialog'], catalog);
    expect(ordered.map((i) => i.name)).toEqual(['slot', 'button', 'dialog']);
  });

  it('rejects circular dependencies', () => {
    const catalog = new Map<string, RegistryItem>([
      ['a', makeItem('a', ['b'])],
      ['b', makeItem('b', ['a'])],
    ]);

    expect(() => resolveRegistryGraph(['a'], catalog)).toThrow(/Circular registry dependency/);
  });

  it('builds a valid v1 registry index', () => {
    const index = buildRegistryIndex([makeItem('button')]);
    expect(index.schemaVersion).toBe('1.0');
    expect(index.items[0]).toMatchObject({ name: 'button', fileCount: 1 });
  });

  it('generates, writes, and loads verified static v2 registry catalogs with aliases and themes', () => {
    const wsRoot = findWorkspaceRoot();
    expect(wsRoot).not.toBeNull();
    const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tessera-reg-'));
    try {
      const built = writeStaticRegistry(outDir, wsRoot!);
      expect(built.index.schemaVersion).toBe('2.0.0');
      expect(built.index.itemCount).toBeGreaterThanOrEqual(80);

      const loaded = loadRegistryFromDisk(outDir);
      expect(loaded.index.itemCount).toBe(built.index.itemCount);

      const btn = getRegistryItemManifest(loaded, 'button', '1.0.0');
      expect(btn?.dependencies).toContain('utils');

      const animatedCard = getRegistryItemManifest(loaded, 'animated-card');
      expect(animatedCard?.id).toBe('spotlight-card');

      const midnight = getRegistryItemManifest(loaded, 'theme-midnight');
      expect(midnight?.category).toBe('themes');

      const dataHits = searchRegistry(loaded.index, 'table');
      expect(dataHits.some((h) => h.id === 'data-table')).toBe(true);
    } finally {
      fs.rmSync(outDir, { recursive: true, force: true });
    }
  });
});
