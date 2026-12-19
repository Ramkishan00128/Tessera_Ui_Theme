import { describe, expect, it } from 'vitest';
import { RegistryItemManifestSchema, createFileManifest } from '@tessera-ui/registry-schema';
import {
  DependencyResolutionError,
  compareSemver,
  formatDependencyTree,
  resolveDependencyGraph,
  satisfiesSemver,
} from '../src/index.ts';

function makeManifest(
  id: string,
  version: string,
  dependencies: string[] = [],
  externalDependencies: Record<string, string> = {},
  channel: 'stable' | 'beta' | 'experimental' = 'stable',
) {
  return RegistryItemManifestSchema.parse({
    id,
    name: id,
    description: `${id} component`,
    category: 'core',
    type: 'ui-component',
    version,
    channel,
    files: [
      createFileManifest(
        `components/${id}.tsx`,
        `ui/${id}.tsx`,
        `export const ${id} = () => null;`,
      ),
    ],
    dependencies,
    externalDependencies,
  });
}

describe('@tessera-ui/dependency-resolver', () => {
  it('evaluates semver comparisons and ranges accurately', () => {
    expect(compareSemver('1.2.0', '1.1.9')).toBeGreaterThan(0);
    expect(compareSemver('1.0.0', '1.0.0-beta.1')).toBeGreaterThan(0);
    expect(satisfiesSemver('1.4.2', '^1.0.0')).toBe(true);
    expect(satisfiesSemver('2.0.0', '^1.0.0')).toBe(false);
    expect(satisfiesSemver('1.2.5', '~1.2.0')).toBe(true);
    expect(satisfiesSemver('1.3.0', '~1.2.0')).toBe(false);
  });

  it('resolves transitive DAGs, deduplicates shared nodes, and formats dependency trees', () => {
    const items = [
      makeManifest('utils', '1.0.0'),
      makeManifest('button', '1.0.0', ['utils'], { 'lucide-react': '^0.546.0' }),
      makeManifest('dialog', '1.0.0', ['button', 'utils'], { '@floating-ui/dom': '^1.8.0' }),
      makeManifest('dialog', '1.1.0', ['button', 'utils'], { '@floating-ui/dom': '^1.8.0' }),
    ];

    const resolved = resolveDependencyGraph(['dialog@1.0.0', 'button'], items);
    expect(resolved.items.map((i) => `${i.id}@${i.version}`)).toEqual([
      'utils@1.0.0',
      'button@1.0.0',
      'dialog@1.0.0',
    ]);
    expect(resolved.externalDependencies).toEqual({
      'lucide-react': '^0.546.0',
      '@floating-ui/dom': '^1.8.0',
    });

    const treeText = formatDependencyTree(resolved.trees);
    expect(treeText).toContain('dialog@1.0.0');
    expect(treeText).toContain('button@1.0.0');
    expect(treeText).toContain('utils@1.0.0');
  });

  it('detects circular dependencies, missing items, and conflicting version constraints', () => {
    const circular = [makeManifest('a', '1.0.0', ['b']), makeManifest('b', '1.0.0', ['a'])];
    expect(() => resolveDependencyGraph(['a'], circular)).toThrow(DependencyResolutionError);
    expect(() => resolveDependencyGraph(['a'], circular)).toThrow(/Circular dependency/);

    expect(() => resolveDependencyGraph(['nonexistent'], [])).toThrow(/Unknown registry item/);

    const conflicting = [
      makeManifest('utils', '1.0.0'),
      makeManifest('utils', '2.0.0'),
      makeManifest('alpha', '1.0.0', ['utils@1.0.0']),
      makeManifest('beta', '1.0.0', ['utils@2.0.0']),
    ];
    expect(() => resolveDependencyGraph(['alpha', 'beta'], conflicting)).toThrow(
      /Version conflict/,
    );
  });
});
