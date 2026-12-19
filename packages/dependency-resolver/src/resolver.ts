import type { RegistryChannel, RegistryItemManifest } from '@tessera-ui/registry-schema';
import {
  compareSemver,
  parseItemSpecifier,
  pickBestMatchingVersion,
  satisfiesSemver,
} from './semver.ts';

export class DependencyResolutionError extends Error {
  readonly code:
    | 'UNKNOWN_ITEM'
    | 'VERSION_NOT_FOUND'
    | 'CIRCULAR_DEPENDENCY'
    | 'VERSION_CONFLICT'
    | 'CHANNEL_RESTRICTED';

  constructor(
    code:
      | 'UNKNOWN_ITEM'
      | 'VERSION_NOT_FOUND'
      | 'CIRCULAR_DEPENDENCY'
      | 'VERSION_CONFLICT'
      | 'CHANNEL_RESTRICTED',
    message: string,
  ) {
    super(message);
    this.name = 'DependencyResolutionError';
    this.code = code;
  }
}

export interface DependencyConflict {
  kind: 'internal' | 'external';
  name: string;
  requestedBy: Array<{ source: string; constraint: string }>;
  reason: string;
}

export interface DependencyTreeNode {
  id: string;
  version: string;
  channel: RegistryChannel;
  requestedConstraint?: string;
  externalDependencies: Record<string, string>;
  peerDependencies: Record<string, string>;
  optionalDependencies: Record<string, string>;
  children: DependencyTreeNode[];
  circular?: boolean;
}

export interface ResolutionOptions {
  /** Allow beta/experimental items without explicit @version */
  channel?: RegistryChannel;
  includeOptional?: boolean;
  aliasMap?: Record<string, string>;
}

export interface ResolvedDependencyGraph {
  /** Topological order (dependencies before dependents) */
  items: RegistryItemManifest[];
  /** Deduplicated external npm dependencies */
  externalDependencies: Record<string, string>;
  /** Deduplicated peer dependencies */
  peerDependencies: Record<string, string>;
  /** Optional dependencies noted on resolved items */
  optionalDependencies: Record<string, string>;
  /** Merged required utilities, CSS, tokens, themes, animations, icons */
  requiredUtilities: string[];
  requiredCss: string[];
  requiredTokens: string[];
  requiredThemes: string[];
  requiredAnimations: string[];
  requiredIcons: string[];
  /** Warnings such as deprecation notices or non-fatal external range mismatches */
  warnings: string[];
  conflicts: DependencyConflict[];
  trees: DependencyTreeNode[];
}

export type VersionedCatalog = Map<string, RegistryItemManifest[]>;

export function toVersionedCatalog(items: RegistryItemManifest[]): VersionedCatalog {
  const catalog: VersionedCatalog = new Map();
  for (const item of items) {
    const existing = catalog.get(item.id) ?? [];
    existing.push(item);
    catalog.set(item.id, existing);
  }
  return catalog;
}

function channelRank(channel: RegistryChannel): number {
  switch (channel) {
    case 'stable':
      return 3;
    case 'beta':
      return 2;
    case 'experimental':
      return 1;
  }
}

function selectManifestVersion(
  id: string,
  candidates: RegistryItemManifest[],
  range: string | undefined,
  requestedChannel: RegistryChannel,
  explicitRequest: boolean,
): RegistryItemManifest {
  const minRank = explicitRequest && range ? 1 : channelRank(requestedChannel);
  const eligible = candidates.filter((c) => channelRank(c.channel) >= minRank || explicitRequest);
  const pool = eligible.length > 0 ? eligible : candidates;

  const versionStrings = pool.map((c) => c.version);
  const pickedVersion = pickBestMatchingVersion(
    versionStrings,
    range,
    requestedChannel !== 'stable' || Boolean(range?.includes('-')),
  );

  if (!pickedVersion) {
    throw new DependencyResolutionError(
      'VERSION_NOT_FOUND',
      `No version of "${id}" satisfies constraint "${range ?? 'latest'}" (available: ${candidates.map((c) => c.version).join(', ')}).`,
    );
  }

  const found = pool.find((c) => c.version === pickedVersion);
  if (!found) {
    throw new DependencyResolutionError(
      'VERSION_NOT_FOUND',
      `Manifest for ${id}@${pickedVersion} missing.`,
    );
  }
  return found;
}

export function resolveDependencyGraph(
  requestedSpecs: string[],
  catalogInput: VersionedCatalog | Map<string, RegistryItemManifest> | RegistryItemManifest[],
  options: ResolutionOptions = {},
): ResolvedDependencyGraph {
  const catalog: VersionedCatalog = Array.isArray(catalogInput)
    ? toVersionedCatalog(catalogInput)
    : catalogInput instanceof Map && isSingleItemMap(catalogInput)
      ? toVersionedCatalog(Array.from(catalogInput.values()))
      : (catalogInput as VersionedCatalog);

  const aliasMap = options.aliasMap ?? {};
  const channel = options.channel ?? 'stable';

  const resolvedMap = new Map<string, RegistryItemManifest>();
  const constraintsByItem = new Map<string, Array<{ source: string; constraint: string }>>();
  const ordered: RegistryItemManifest[] = [];
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const conflicts: DependencyConflict[] = [];
  const warnings: string[] = [];

  function resolveAlias(rawId: string): string {
    return aliasMap[rawId] ?? rawId;
  }

  function visit(
    rawSpec: string,
    trail: string[],
    source: string,
    explicitRequest: boolean,
  ): DependencyTreeNode {
    const parsed = parseItemSpecifier(rawSpec);
    const id = resolveAlias(parsed.id);

    if (visiting.has(id)) {
      throw new DependencyResolutionError(
        'CIRCULAR_DEPENDENCY',
        `Circular dependency detected: ${[...trail, id].join(' -> ')}`,
      );
    }

    const candidates = catalog.get(id);
    if (!candidates || candidates.length === 0) {
      throw new DependencyResolutionError(
        'UNKNOWN_ITEM',
        `Unknown registry item "${id}"${trail.length ? ` (required by ${trail[trail.length - 1]})` : ''}.`,
      );
    }

    if (parsed.range) {
      const list = constraintsByItem.get(id) ?? [];
      list.push({ source, constraint: parsed.range });
      constraintsByItem.set(id, list);
    }

    const alreadyPicked = resolvedMap.get(id);
    const manifest = alreadyPicked
      ? alreadyPicked
      : selectManifestVersion(id, candidates, parsed.range, channel, explicitRequest);

    if (alreadyPicked && parsed.range && !satisfiesSemver(alreadyPicked.version, parsed.range)) {
      conflicts.push({
        kind: 'internal',
        name: id,
        requestedBy: constraintsByItem.get(id) ?? [{ source, constraint: parsed.range }],
        reason: `Selected ${id}@${alreadyPicked.version} does not satisfy ${parsed.range} requested by ${source}`,
      });
      throw new DependencyResolutionError(
        'VERSION_CONFLICT',
        `Version conflict on "${id}": selected ${alreadyPicked.version}, but ${source} requires ${parsed.range}.`,
      );
    }

    resolvedMap.set(id, manifest);

    if (manifest.deprecation?.deprecated) {
      const replacementHint = manifest.deprecation.replacement
        ? ` Use "${manifest.deprecation.replacement}" instead.`
        : '';
      warnings.push(
        `Deprecated item "${manifest.id}@${manifest.version}": ${manifest.deprecation.message ?? 'Scheduled for removal.'}${replacementHint}`,
      );
    }

    const childNodes: DependencyTreeNode[] = [];
    if (!visited.has(id)) {
      visiting.add(id);
      for (const depSpec of manifest.dependencies) {
        const childTree = visit(depSpec, [...trail, id], id, false);
        childNodes.push(childTree);
      }
      visiting.delete(id);
      visited.add(id);
      ordered.push(manifest);
    }

    return {
      id: manifest.id,
      version: manifest.version,
      channel: manifest.channel,
      requestedConstraint: parsed.range,
      externalDependencies: { ...manifest.externalDependencies },
      peerDependencies: { ...manifest.peerDependencies },
      optionalDependencies: { ...manifest.optionalDependencies },
      children: childNodes,
    };
  }

  const trees = requestedSpecs.map((spec) => visit(spec, [], 'root', true));

  // Merge external, peer, and optional dependencies cleanly
  const externalDependencies: Record<string, string> = {};
  const externalSources = new Map<string, Array<{ source: string; constraint: string }>>();
  const peerDependencies: Record<string, string> = {};
  const optionalDependencies: Record<string, string> = {};
  const utilSet = new Set<string>();
  const cssSet = new Set<string>();
  const tokenSet = new Set<string>();
  const themeSet = new Set<string>();
  const animSet = new Set<string>();
  const iconSet = new Set<string>();

  for (const item of ordered) {
    for (const [pkg, ver] of Object.entries(item.externalDependencies)) {
      const list = externalSources.get(pkg) ?? [];
      list.push({ source: item.id, constraint: ver });
      externalSources.set(pkg, list);

      const existing = externalDependencies[pkg];
      if (!existing) {
        externalDependencies[pkg] = ver;
      } else if (existing !== ver) {
        // Keep the higher lower-bound range if comparable, and warn if incompatible major
        const existingClean = existing.replace(/^[\^~>=<\s]+/, '');
        const newClean = ver.replace(/^[\^~>=<\s]+/, '');
        try {
          if (compareSemver(newClean, existingClean) > 0) {
            externalDependencies[pkg] = ver;
          }
        } catch {
          // Keep existing if non-numeric range expression
        }
      }
    }

    for (const [pkg, ver] of Object.entries(item.peerDependencies)) {
      if (!peerDependencies[pkg]) peerDependencies[pkg] = ver;
    }

    for (const [pkg, ver] of Object.entries(item.optionalDependencies)) {
      if (!optionalDependencies[pkg]) optionalDependencies[pkg] = ver;
      if (options.includeOptional && !externalDependencies[pkg]) {
        externalDependencies[pkg] = ver;
      }
    }

    for (const u of item.requiredUtilities) utilSet.add(u);
    for (const c of item.requiredCss) cssSet.add(c);
    for (const t of item.requiredTokens) tokenSet.add(t);
    for (const th of item.requiredThemes) themeSet.add(th);
    for (const a of item.requiredAnimations) animSet.add(a);
    for (const ic of item.requiredIcons) iconSet.add(ic);
  }

  return {
    items: ordered,
    externalDependencies,
    peerDependencies,
    optionalDependencies,
    requiredUtilities: Array.from(utilSet),
    requiredCss: Array.from(cssSet),
    requiredTokens: Array.from(tokenSet),
    requiredThemes: Array.from(themeSet),
    requiredAnimations: Array.from(animSet),
    requiredIcons: Array.from(iconSet),
    warnings,
    conflicts,
    trees,
  };
}

function isSingleItemMap(
  map: Map<string, RegistryItemManifest> | VersionedCatalog,
): map is Map<string, RegistryItemManifest> {
  const first = map.values().next();
  if (first.done) return true;
  return !Array.isArray(first.value);
}

export function formatDependencyTree(trees: DependencyTreeNode[]): string {
  const lines: string[] = [];

  function walk(node: DependencyTreeNode, prefix: string, isLast: boolean, isRoot: boolean) {
    const connector = isRoot ? '' : isLast ? '└── ' : '├── ';
    const extCount = Object.keys(node.externalDependencies).length;
    const extBadge =
      extCount > 0 ? ` [npm: ${Object.keys(node.externalDependencies).join(', ')}]` : '';
    const chBadge = node.channel !== 'stable' ? ` (${node.channel})` : '';
    lines.push(`${prefix}${connector}${node.id}@${node.version}${chBadge}${extBadge}`);
    const nextPrefix = isRoot ? '' : `${prefix}${isLast ? '    ' : '│   '}`;
    node.children.forEach((child, idx) => {
      walk(child, nextPrefix, idx === node.children.length - 1, false);
    });
  }

  trees.forEach((tree, index) => {
    walk(tree, '', index === trees.length - 1, true);
  });

  return lines.join('\n');
}
