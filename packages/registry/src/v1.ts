import { z } from 'zod';
import { computeSha256 } from '@tessera-ui/registry-schema';

export const RegistryPropSchema = z.object({
  name: z.string().min(1),
  type: z.string().min(1),
  required: z.boolean().default(false),
  defaultValue: z.string().optional(),
  description: z.string().default(''),
});

export const RegistryFileSchema = z.object({
  path: z.string().min(1),
  target: z.string().min(1),
  content: z.string(),
  sha256: z.string().length(64),
});

export const RegistryItemSchema = z.object({
  name: z.string().regex(/^[a-z0-9-]+$/),
  version: z.string().min(1),
  category: z.enum([
    'layout',
    'display',
    'actions',
    'surfaces',
    'forms',
    'overlays',
    'navigation',
    'data',
    'kinetic',
    'blocks',
  ]),
  status: z.enum(['alpha', 'beta', 'stable']).default('stable'),
  rscSafe: z.boolean().default(false),
  motionTier: z.enum(['none', 'tier-1-css', 'tier-2-physics']).default('none'),
  description: z.string().default(''),
  npmDependencies: z.array(z.string()).default([]),
  registryDependencies: z.array(z.string()).default([]),
  props: z.array(RegistryPropSchema).default([]),
  files: z.array(RegistryFileSchema).min(1),
});

export const RegistryIndexSchema = z.object({
  schemaVersion: z.literal('1.0'),
  generatedAt: z.string(),
  items: z.array(
    RegistryItemSchema.omit({ files: true, props: true }).extend({
      fileCount: z.number().int().nonnegative(),
    }),
  ),
});

export type RegistryProp = z.infer<typeof RegistryPropSchema>;
export type RegistryFile = z.infer<typeof RegistryFileSchema>;
export type RegistryItem = z.infer<typeof RegistryItemSchema>;
export type RegistryIndex = z.infer<typeof RegistryIndexSchema>;

export function createRegistryFile(path: string, target: string, content: string): RegistryFile {
  return {
    path,
    target,
    content,
    sha256: computeSha256(content),
  };
}

/**
 * Topologically resolves all registry dependencies for a requested set of component names.
 * Throws explicitly on unknown items or dependency cycles.
 */
export function resolveRegistryGraph(
  requested: string[],
  catalog: Map<string, RegistryItem>,
): RegistryItem[] {
  const ordered: RegistryItem[] = [];
  const visiting = new Set<string>();
  const visited = new Set<string>();

  function visit(name: string, trail: string[]) {
    if (visited.has(name)) return;
    if (visiting.has(name)) {
      throw new Error(`Circular registry dependency detected: ${[...trail, name].join(' -> ')}`);
    }

    const item = catalog.get(name);
    if (!item) {
      throw new Error(`Unknown registry item "${name}"`);
    }

    visiting.add(name);
    for (const dep of item.registryDependencies) {
      visit(dep, [...trail, name]);
    }
    visiting.delete(name);
    visited.add(name);
    ordered.push(item);
  }

  for (const name of requested) {
    visit(name, []);
  }

  return ordered;
}

export function buildRegistryIndex(items: RegistryItem[]): RegistryIndex {
  return {
    schemaVersion: '1.0',
    generatedAt: new Date().toISOString(),
    items: items.map(({ files: _files, props: _props, ...summary }) => ({
      ...summary,
      fileCount: _files.length,
    })),
  };
}
