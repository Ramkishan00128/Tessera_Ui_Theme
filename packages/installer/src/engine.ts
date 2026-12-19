import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  formatDependencyTree,
  parseItemSpecifier,
  resolveDependencyGraph,
  type DependencyTreeNode,
} from '@tessera-ui/dependency-resolver';
import {
  detectProject,
  type DetectedProject,
  type PackageManager,
} from '@tessera-ui/project-detector';
import { loadDefaultRegistry, type LoadedRegistry } from '@tessera-ui/registry';
import {
  TesseraConfigV2Schema,
  TesseraLockfileV2Schema,
  assertSafeFileConfinement,
  assertSafePackageName,
  assertTrustedRegistryUrl,
  computeManifestChecksum,
  computeSha256,
  migrateV1ConfigToV2,
  scanSourceForUnsafePatterns,
  verifySha256,
  type DistributionMode,
  type MotionMode,
  type RegistryChannel,
  type RegistryItemManifest,
  type StylingMode,
  type TesseraConfigV2,
  type TesseraLockfileV2,
} from '@tessera-ui/registry-schema';
import { wireCssEntrypoint } from './css-wiring.ts';
import { resolveTargetPath, transformSourceForProject } from './transform.ts';

export type ConflictStrategy = 'skip' | 'overwrite' | 'merge' | 'rename' | 'abort';

export interface InitProjectOptions {
  theme?: string;
  distributionMode?: DistributionMode;
  stylingMode?: StylingMode;
  motionMode?: MotionMode;
  channel?: RegistryChannel;
  force?: boolean;
  dryRun?: boolean;
}

export interface InitProjectResult {
  configPath: string;
  config: TesseraConfigV2;
  detected: DetectedProject;
  created: boolean;
  overwritten: boolean;
}

export interface PlannedFileAction {
  itemId: string;
  itemVersion: string;
  registryTarget: string;
  destinationPath: string;
  action: 'create' | 'overwrite' | 'skip' | 'merge' | 'rename' | 'unchanged';
  content: string;
  sha256: string;
}

export interface InstallationPlan {
  requested: string[];
  resolvedItems: RegistryItemManifest[];
  dependencyTrees: DependencyTreeNode[];
  formattedTree: string;
  fileActions: PlannedFileAction[];
  externalDependencies: Record<string, string>;
  missingNpmDependencies: string[];
  cssImportsToWire: string[];
  themeActivated?: string;
  warnings: string[];
  conflicts: Array<{ destinationPath: string; itemId: string; resolution: ConflictStrategy }>;
  detected: DetectedProject;
  config: TesseraConfigV2;
}

export interface InstallOptions {
  registryDir?: string;
  channel?: RegistryChannel;
  conflictStrategy?: ConflictStrategy;
  force?: boolean;
  dryRun?: boolean;
  skipNpmInstall?: boolean;
  includeOptional?: boolean;
  yes?: boolean;
  onBeforeCommit?: () => void;
}

export interface InstallationReport {
  ok: boolean;
  dryRun: boolean;
  stepsCompleted: string[];
  plan: InstallationPlan;
  writtenFiles: string[];
  skippedFiles: string[];
  installedNpmPackages: string[];
  cssUpdated: boolean;
  lockfilePath: string;
  rolledBack: boolean;
  error?: string;
}

export interface ValidationIssue {
  severity: 'error' | 'warning';
  code: string;
  message: string;
  target?: string;
}

export interface ValidationReport {
  ok: boolean;
  issues: ValidationIssue[];
  checkedItems: number;
  checkedFiles: number;
}

function readProjectConfig(cwd: string, detected: DetectedProject): TesseraConfigV2 {
  if (detected.existingTesseraConfig) {
    return detected.existingTesseraConfig;
  }
  return TesseraConfigV2Schema.parse({
    framework: detected.framework,
    language: detected.language,
    distributionMode: 'copy-source',
    stylingMode: detected.stylingMode,
    motionMode: detected.hasMotionPackage ? 'motion-lazy' : 'css-only',
    theme: 'modern-light',
    cssEntry: detected.cssEntry,
    srcDir: detected.srcDir,
    packageManager: detected.packageManager,
    aliases: {
      components: detected.aliasMapping.components,
      primitives: detected.aliasMapping.primitives,
      utils: detected.aliasMapping.utils,
      hooks: detected.aliasMapping.hooks,
      themes: detected.aliasMapping.themes,
      animations: detected.aliasMapping.animations,
      blocks: detected.aliasMapping.blocks,
    },
  });
}

export function initTesseraProject(
  cwd: string,
  options: InitProjectOptions = {},
): InitProjectResult {
  const rootDir = path.resolve(cwd);
  const detected = detectProject(rootDir);
  const v2ConfigPath = assertSafeFileConfinement(rootDir, 'tessera.config.json');
  const legacyPath = assertSafeFileConfinement(rootDir, 'tessera.json');
  const existsV2 = fs.existsSync(v2ConfigPath);
  const existsLegacy = fs.existsSync(legacyPath);

  if ((existsV2 || existsLegacy) && !options.force) {
    const existing = detected.existingTesseraConfig ?? readProjectConfig(rootDir, detected);
    return {
      configPath: existsV2 ? v2ConfigPath : legacyPath,
      config: existing,
      detected,
      created: false,
      overwritten: false,
    };
  }

  let baseConfig = readProjectConfig(rootDir, detected);
  if (existsLegacy && !existsV2 && options.force) {
    try {
      const legacyJson = JSON.parse(fs.readFileSync(legacyPath, 'utf8'));
      baseConfig = migrateV1ConfigToV2(legacyJson);
    } catch {
      // Keep detected config
    }
  }

  const config = TesseraConfigV2Schema.parse({
    ...baseConfig,
    $schema: 'https://tessera-ui.dev/schemas/tessera.config.schema.json',
    framework: detected.framework,
    language: detected.language,
    stylingMode: options.stylingMode ?? detected.stylingMode,
    distributionMode: options.distributionMode ?? baseConfig.distributionMode,
    motionMode: options.motionMode ?? baseConfig.motionMode,
    theme: options.theme ?? baseConfig.theme,
    channel: options.channel ?? baseConfig.channel,
    cssEntry: detected.cssEntry,
    srcDir: detected.srcDir,
    packageManager: detected.packageManager,
  });

  if (!options.dryRun) {
    fs.writeFileSync(v2ConfigPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
  }

  return {
    configPath: v2ConfigPath,
    config,
    detected,
    created: !existsV2,
    overwritten: existsV2,
  };
}

function resolveRegistryWithSecurity(
  registryLocation?: string,
  config?: TesseraConfigV2,
): LoadedRegistry {
  if (registryLocation) {
    const checked = assertTrustedRegistryUrl(registryLocation, config?.trustedRegistries);
    if (checked.kind === 'remote') {
      throw new Error(
        `Remote registry fetch (${checked.normalized}) requires offline-free network access; use a local static registry directory or bundled catalog.`,
      );
    }
    return loadDefaultRegistry(checked.normalized);
  }
  return loadDefaultRegistry();
}

function readLockfile(rootDir: string): TesseraLockfileV2 {
  const lockPath = assertSafeFileConfinement(rootDir, '.tessera/lock.json');
  if (!fs.existsSync(lockPath)) {
    return TesseraLockfileV2Schema.parse({
      lockfileVersion: 2,
      updatedAt: new Date().toISOString(),
      items: {},
    });
  }
  try {
    return TesseraLockfileV2Schema.parse(JSON.parse(fs.readFileSync(lockPath, 'utf8')));
  } catch {
    return TesseraLockfileV2Schema.parse({
      lockfileVersion: 2,
      updatedAt: new Date().toISOString(),
      items: {},
    });
  }
}

export function planInstallation(
  cwd: string,
  requestedSpecs: string[],
  options: InstallOptions = {},
): InstallationPlan {
  const rootDir = path.resolve(cwd);
  assertSafeFileConfinement(rootDir, 'tessera.config.json');
  assertSafeFileConfinement(rootDir, 'tessera.json');
  const detected = detectProject(rootDir);
  const config = readProjectConfig(rootDir, detected);
  const registry = resolveRegistryWithSecurity(options.registryDir, config);

  const normalizedSpecs = requestedSpecs.map((spec) => {
    const parsed = parseItemSpecifier(spec);
    const canonical = registry.index.aliasMap[parsed.id] ?? parsed.id;
    return parsed.range ? `${canonical}@${parsed.range}` : canonical;
  });

  const graph = resolveDependencyGraph(normalizedSpecs, registry.manifestsById, {
    channel: options.channel ?? config.channel,
    includeOptional: options.includeOptional,
    aliasMap: registry.index.aliasMap,
  });

  const strategy: ConflictStrategy = options.force
    ? 'overwrite'
    : (options.conflictStrategy ?? 'overwrite');

  const fileActions: PlannedFileAction[] = [];
  const conflicts: InstallationPlan['conflicts'] = [];
  const cssImportsToWire: string[] = [];
  const seenTargets = new Set<string>();
  const warnings = [...graph.warnings];
  let themeActivated: string | undefined;

  const FOUNDATION_NPM_PACKAGES: Record<string, { pkg: string; range: string }> = {
    utils: { pkg: '@tessera-ui/utils', range: '^0.1.0' },
    'tessera-core': { pkg: '@tessera-ui/core', range: '^0.1.0' },
    hooks: { pkg: '@tessera-ui/hooks', range: '^0.1.0' },
    icons: { pkg: '@tessera-ui/icons', range: '^0.1.0' },
    primitives: { pkg: '@tessera-ui/primitives', range: '^0.1.0' },
    'tessera-motion': { pkg: '@tessera-ui/motion', range: '^0.1.0' },
  };
  const extraExternalDeps: Record<string, string> = {};

  for (const item of graph.items) {
    // Check framework compatibility
    if (!item.compatibility.tailwindModes.includes(config.stylingMode)) {
      warnings.push(
        `${item.id}@${item.version} has limited support for styling mode "${config.stylingMode}".`,
      );
    }

    if (item.type === 'theme' && item.requiredThemes[0]) {
      themeActivated = item.requiredThemes[0];
    }

    if (config.distributionMode === 'npm-full') {
      if (item.type === 'ui-component' || item.type === 'block') {
        extraExternalDeps['@tessera-ui/components'] = '^0.1.0';
        continue;
      }
      if (item.type === 'theme') {
        extraExternalDeps['@tessera-ui/themes'] = '^0.1.0';
        continue;
      }
      if (item.type === 'animation') {
        extraExternalDeps['@tessera-ui/motion'] = '^0.1.0';
        continue;
      }
      const mapped = FOUNDATION_NPM_PACKAGES[item.id];
      if (mapped) {
        extraExternalDeps[mapped.pkg] = mapped.range;
        continue;
      }
    } else if (config.distributionMode === 'npm-hybrid') {
      const mapped = FOUNDATION_NPM_PACKAGES[item.id];
      if (mapped) {
        extraExternalDeps[mapped.pkg] = mapped.range;
        continue;
      }
    }

    for (const file of item.files) {
      if (!verifySha256(file.content, file.sha256)) {
        throw new Error(`Integrity check failed for ${item.id}@${item.version}:${file.path}`);
      }
      const unsafe = scanSourceForUnsafePatterns(file.content, `${item.id}/${file.path}`);
      if (unsafe.length > 0) {
        throw new Error(`Security scan blocked installation: ${unsafe.join('; ')}`);
      }

      const transformed = transformSourceForProject(file.content, file.target, config, detected);
      const destinationPath = resolveTargetPath(file.target, config, detected);

      if (seenTargets.has(destinationPath)) continue;
      seenTargets.add(destinationPath);

      if (destinationPath.endsWith('.css')) {
        cssImportsToWire.push(destinationPath);
      }

      const absDest = assertSafeFileConfinement(rootDir, destinationPath);
      let action: PlannedFileAction['action'] = 'create';
      let finalDest = destinationPath;
      let finalContent = transformed;

      if (fs.existsSync(absDest) && fs.statSync(absDest).isFile()) {
        const currentDisk = fs.readFileSync(absDest, 'utf8');
        if (currentDisk === transformed) {
          action = 'unchanged';
        } else {
          conflicts.push({ destinationPath, itemId: item.id, resolution: strategy });
          switch (strategy) {
            case 'abort':
              throw new Error(
                `File conflict at "${destinationPath}". Re-run with --force or conflictStrategy="overwrite".`,
              );
            case 'skip':
              action = 'skip';
              break;
            case 'rename': {
              const ext = path.posix.extname(destinationPath);
              const stem = destinationPath.slice(0, destinationPath.length - ext.length);
              finalDest = `${stem}.tessera${ext}`;
              action = 'rename';
              break;
            }
            case 'merge':
              if (destinationPath.endsWith('.css')) {
                finalContent = `${currentDisk.trimEnd()}\n\n/* Tessera merged update */\n${transformed}`;
                action = 'merge';
              } else {
                action = 'overwrite';
              }
              break;
            case 'overwrite':
            default:
              action = 'overwrite';
              break;
          }
        }
      }

      fileActions.push({
        itemId: item.id,
        itemVersion: item.version,
        registryTarget: file.target,
        destinationPath: finalDest,
        action,
        content: finalContent,
        sha256: computeSha256(finalContent),
      });
    }
  }

  // Determine missing external npm packages
  const allInstalledDeps = { ...detected.dependencies, ...detected.devDependencies };
  const mergedExternalDependencies = { ...graph.externalDependencies, ...extraExternalDeps };
  const missingNpmDependencies: string[] = [];
  for (const [pkgName, versionRange] of Object.entries(mergedExternalDependencies)) {
    assertSafePackageName(pkgName);
    if (!allInstalledDeps[pkgName]) {
      missingNpmDependencies.push(versionRange === '*' ? pkgName : `${pkgName}@${versionRange}`);
    }
  }

  return {
    requested: requestedSpecs,
    resolvedItems: graph.items,
    dependencyTrees: graph.trees,
    formattedTree: formatDependencyTree(graph.trees),
    fileActions,
    externalDependencies: mergedExternalDependencies,
    missingNpmDependencies,
    cssImportsToWire,
    themeActivated,
    warnings,
    conflicts,
    detected,
    config,
  };
}

function runPackageManagerInstall(cwd: string, pm: PackageManager, packageSpecs: string[]): void {
  for (const spec of packageSpecs) {
    const pkgName = spec.startsWith('@')
      ? spec.slice(0, spec.indexOf('@', 1) === -1 ? spec.length : spec.indexOf('@', 1))
      : spec.split('@')[0]!;
    assertSafePackageName(pkgName);
  }
  const cmd = pm === 'yarn' ? 'yarn' : pm;
  const args =
    pm === 'npm'
      ? ['install', '--no-audit', '--no-fund', ...packageSpecs]
      : ['add', ...packageSpecs];
  execFileSync(cmd, args, { cwd, stdio: 'pipe' });
}

export function executeInstallation(
  cwd: string,
  requestedSpecs: string[],
  options: InstallOptions = {},
): InstallationReport {
  const rootDir = path.resolve(cwd);
  const stepsCompleted: string[] = [];
  const plan = planInstallation(rootDir, requestedSpecs, options);
  stepsCompleted.push(
    'resolve-manifest',
    'verify-integrity',
    'resolve-dag',
    'inspect-project',
    'build-plan',
  );

  const lockfilePath = assertSafeFileConfinement(rootDir, '.tessera/lock.json');

  if (options.dryRun) {
    return {
      ok: true,
      dryRun: true,
      stepsCompleted: [...stepsCompleted, 'dry-run-preview'],
      plan,
      writtenFiles: [],
      skippedFiles: plan.fileActions
        .filter((f) => f.action === 'skip')
        .map((f) => f.destinationPath),
      installedNpmPackages: [],
      cssUpdated: false,
      lockfilePath,
      rolledBack: false,
    };
  }

  // Backup snapshot for transactional rollback
  const backups = new Map<string, string | null>();
  const recordBackup = (absPath: string) => {
    if (!backups.has(absPath)) {
      backups.set(absPath, fs.existsSync(absPath) ? fs.readFileSync(absPath, 'utf8') : null);
    }
  };

  const writtenFiles: string[] = [];
  const skippedFiles: string[] = [];
  const installedNpmPackages: string[] = [];
  let cssUpdated = false;
  let rolledBack = false;

  const rollbackAll = () => {
    rolledBack = true;
    for (const [absPath, previous] of backups.entries()) {
      try {
        if (previous === null) {
          if (fs.existsSync(absPath)) fs.rmSync(absPath, { force: true });
        } else {
          fs.mkdirSync(path.dirname(absPath), { recursive: true });
          fs.writeFileSync(absPath, previous, 'utf8');
        }
      } catch {
        // Best effort during rollback
      }
    }
  };

  try {
    // Ensure tessera.config.json exists
    const configPath = assertSafeFileConfinement(rootDir, 'tessera.config.json');
    if (!fs.existsSync(configPath)) {
      recordBackup(configPath);
      fs.writeFileSync(configPath, `${JSON.stringify(plan.config, null, 2)}\n`, 'utf8');
      stepsCompleted.push('write-config');
    }

    // Install missing external npm deps if requested
    if (plan.missingNpmDependencies.length > 0 && !options.skipNpmInstall) {
      const pkgJsonPath = assertSafeFileConfinement(rootDir, 'package.json');
      recordBackup(pkgJsonPath);
      runPackageManagerInstall(rootDir, plan.detected.packageManager, plan.missingNpmDependencies);
      installedNpmPackages.push(...plan.missingNpmDependencies);
      stepsCompleted.push('install-external-deps');
    }

    // Write component/theme/utility/animation files
    for (const action of plan.fileActions) {
      if (action.action === 'skip' || action.action === 'unchanged') {
        skippedFiles.push(action.destinationPath);
        continue;
      }
      const absDest = assertSafeFileConfinement(rootDir, action.destinationPath);
      recordBackup(absDest);
      fs.mkdirSync(path.dirname(absDest), { recursive: true });
      fs.writeFileSync(absDest, action.content, 'utf8');
      if (!verifySha256(fs.readFileSync(absDest, 'utf8'), action.sha256)) {
        throw new Error(`Post-write verification failed for ${action.destinationPath}`);
      }
      writtenFiles.push(action.destinationPath);
    }
    stepsCompleted.push('write-source-files', 'verify-written-files');

    // Wire CSS tokens, component stylesheet, and theme CSS into detected cssEntry
    if (plan.cssImportsToWire.length > 0) {
      const absCss = assertSafeFileConfinement(rootDir, plan.config.cssEntry);
      recordBackup(absCss);
      const wireResult = wireCssEntrypoint(
        rootDir,
        plan.config.cssEntry,
        plan.config.stylingMode,
        plan.cssImportsToWire,
        false,
      );
      cssUpdated = wireResult.updated;
      stepsCompleted.push('wire-css-entry');
    }

    // Update active theme in tessera.config.json if a theme item was installed
    if (plan.themeActivated && fs.existsSync(configPath)) {
      recordBackup(configPath);
      const updatedCfg: TesseraConfigV2 = {
        ...plan.config,
        theme: plan.themeActivated,
      };
      fs.writeFileSync(configPath, `${JSON.stringify(updatedCfg, null, 2)}\n`, 'utf8');
      stepsCompleted.push('update-active-theme');
    }

    if (options.onBeforeCommit) {
      options.onBeforeCommit();
    }

    // Update .tessera/lock.json
    recordBackup(lockfilePath);
    const lock = readLockfile(rootDir);
    const filesByItem = new Map<string, Record<string, string>>();
    for (const action of plan.fileActions) {
      const map = filesByItem.get(action.itemId) ?? {};
      map[action.destinationPath] = action.sha256;
      filesByItem.set(action.itemId, map);
    }

    for (const item of plan.resolvedItems) {
      lock.items[item.id] = {
        id: item.id,
        version: item.version,
        channel: item.channel,
        installedAt: new Date().toISOString(),
        manifestChecksum: item.checksum ?? computeManifestChecksum(item),
        files: filesByItem.get(item.id) ?? {},
        externalDependencies: item.externalDependencies,
      };
    }
    lock.updatedAt = new Date().toISOString();
    fs.mkdirSync(path.dirname(lockfilePath), { recursive: true });
    fs.writeFileSync(lockfilePath, `${JSON.stringify(lock, null, 2)}\n`, 'utf8');
    stepsCompleted.push('write-lockfile');

    return {
      ok: true,
      dryRun: false,
      stepsCompleted,
      plan,
      writtenFiles,
      skippedFiles,
      installedNpmPackages,
      cssUpdated,
      lockfilePath,
      rolledBack: false,
    };
  } catch (err) {
    rollbackAll();
    const message = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      dryRun: false,
      stepsCompleted,
      plan,
      writtenFiles: [],
      skippedFiles: [],
      installedNpmPackages: [],
      cssUpdated: false,
      lockfilePath,
      rolledBack,
      error: message,
    };
  }
}

export function validateProjectInstallation(cwd: string): ValidationReport {
  const rootDir = path.resolve(cwd);
  const issues: ValidationIssue[] = [];
  const detected = detectProject(rootDir);

  if (!detected.existingTesseraConfigPath) {
    issues.push({
      severity: 'error',
      code: 'MISSING_CONFIG',
      message: 'Missing tessera.config.json (or legacy tessera.json). Run `tessera-ui init`.',
    });
  }

  if (!detected.hasReact) {
    issues.push({
      severity: 'warning',
      code: 'MISSING_REACT',
      message: 'React was not found in package.json dependencies.',
    });
  }

  let checkedItems = 0;
  let checkedFiles = 0;

  let lockPath: string;
  try {
    assertSafeFileConfinement(rootDir, 'tessera.config.json');
    assertSafeFileConfinement(rootDir, 'tessera.json');
    lockPath = assertSafeFileConfinement(rootDir, '.tessera/lock.json');
  } catch (err) {
    issues.push({
      severity: 'error',
      code: 'UNSAFE_FILE_CONFINEMENT',
      message: err instanceof Error ? err.message : String(err),
    });
    return {
      ok: false,
      issues,
      checkedItems,
      checkedFiles,
    };
  }

  if (fs.existsSync(lockPath)) {
    try {
      const lock = TesseraLockfileV2Schema.parse(JSON.parse(fs.readFileSync(lockPath, 'utf8')));
      for (const [id, entry] of Object.entries(lock.items)) {
        checkedItems += 1;
        for (const [relTarget, expectedHash] of Object.entries(entry.files)) {
          checkedFiles += 1;
          const absFile = assertSafeFileConfinement(rootDir, relTarget);
          if (!fs.existsSync(absFile)) {
            issues.push({
              severity: 'error',
              code: 'MISSING_INSTALLED_FILE',
              message: `Installed file missing for "${id}": ${relTarget}`,
              target: relTarget,
            });
            continue;
          }
          const actual = fs.readFileSync(absFile, 'utf8');
          if (!verifySha256(actual, expectedHash)) {
            issues.push({
              severity: 'warning',
              code: 'MODIFIED_INSTALLED_FILE',
              message: `Local customization detected in "${relTarget}" (differs from lockfile checksum).`,
              target: relTarget,
            });
          }
        }
      }
    } catch (err) {
      issues.push({
        severity: 'error',
        code: 'CORRUPT_LOCKFILE',
        message: `Invalid .tessera/lock.json: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  }

  const hasErrors = issues.some((i) => i.severity === 'error');
  return {
    ok: !hasErrors,
    issues,
    checkedItems,
    checkedFiles,
  };
}

export function updateInstalledItems(
  cwd: string,
  targetIds: string[] = [],
  options: InstallOptions = {},
): InstallationReport {
  const rootDir = path.resolve(cwd);
  const lock = readLockfile(rootDir);
  const installedIds = Object.keys(lock.items);
  const toUpdate = targetIds.length > 0 ? targetIds : installedIds;

  if (toUpdate.length === 0) {
    throw new Error('No Tessera UI items are recorded in .tessera/lock.json to update.');
  }

  return executeInstallation(rootDir, toUpdate, {
    ...options,
    conflictStrategy: options.force ? 'overwrite' : (options.conflictStrategy ?? 'overwrite'),
  });
}
