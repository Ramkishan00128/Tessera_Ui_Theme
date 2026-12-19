import fs from 'node:fs';
import path from 'node:path';
import { Command } from 'commander';
import pc from 'picocolors';
import { z } from 'zod';
import {
  formatDependencyTree,
  parseItemSpecifier,
  resolveDependencyGraph,
} from '@tessera-ui/dependency-resolver';
import {
  executeInstallation,
  initTesseraProject,
  updateInstalledItems,
  validateProjectInstallation,
  type ConflictStrategy,
} from '@tessera-ui/installer';
import {
  detectPackageManager,
  detectProject,
  getInstallCommand,
  type PackageManager,
} from '@tessera-ui/project-detector';
import { getRegistryItemManifest, loadDefaultRegistry, searchRegistry } from '@tessera-ui/registry';
import {
  RegistryCategorySchema,
  RegistryChannelSchema,
  assertSafeFileConfinement,
  computeSha256,
  type DistributionMode,
  type MotionMode,
  type RegistryCategory,
  type RegistryChannel,
} from '@tessera-ui/registry-schema';

import {
  AVAILABLE_MIGRATIONS,
  rewriteRhfImports,
  runMigrations,
  type MigrationChange,
  type MigrationDefinition,
  type MigrationReport,
} from './migrate.ts';

export const CLI_VERSION = '1.0.0';

export {
  AVAILABLE_MIGRATIONS,
  rewriteRhfImports,
  runMigrations,
  type MigrationChange,
  type MigrationDefinition,
  type MigrationReport,
};

// ============================================================
// Backwards-compatible v1 exports preserved for existing consumers & tests
// ============================================================
export const TesseraConfigSchema = z.object({
  $schema: z.string().optional(),
  distributionMode: z.enum(['npm-full', 'npm-hybrid', 'copy-source']).default('npm-hybrid'),
  stylingMode: z.enum(['tailwind-v4', 'tailwind-v3', 'css-standalone']).default('tailwind-v4'),
  motionMode: z.enum(['css-only', 'motion-lazy', 'none']).default('css-only'),
  theme: z.string().default('architect'),
  aliases: z.object({
    components: z.string().default('@/components/ui'),
    primitives: z.string().default('@/components/primitives'),
    utils: z.string().default('@/lib/utils'),
  }),
  registries: z.record(z.string(), z.string()).default({
    '@tessera': 'https://tessera-ui.dev/r/{type}/{name}.json',
  }),
});

export type TesseraProjectConfig = z.infer<typeof TesseraConfigSchema>;

export interface LockEntry {
  version: string;
  installedAt: string;
  files: Record<string, string>;
}

export interface TesseraLockfile {
  lockfileVersion: 1;
  components: Record<string, LockEntry>;
}

export { detectPackageManager, getInstallCommand, type PackageManager };

export function transformComponentSource(source: string, config: TesseraProjectConfig): string {
  let output = source;

  if (config.distributionMode === 'copy-source') {
    output = output.replaceAll(
      /from ['"]@tessera-ui\/primitives['"]/g,
      `from '${config.aliases.primitives}'`,
    );
    output = output.replaceAll(
      /from ['"]@tessera-ui\/utils['"]/g,
      `from '${config.aliases.utils}'`,
    );
  }

  if (config.motionMode === 'none') {
    output = output.replace(/\s*data-motion-preset=["'][^"']*["']/g, '');
  }

  return output;
}

export function createLockEntry(
  version: string,
  files: Array<{ target: string; content: string }>,
): LockEntry {
  return {
    version,
    installedAt: new Date().toISOString(),
    files: Object.fromEntries(files.map((f) => [f.target, computeSha256(f.content)])),
  };
}

export function verifyLockIntegrity(
  entry: LockEntry,
  currentFiles: Array<{ target: string; content: string }>,
): Array<{ target: string; status: 'clean' | 'modified' | 'missing' }> {
  const byTarget = new Map(currentFiles.map((f) => [f.target, f.content]));
  return Object.entries(entry.files).map(([target, expectedHash]) => {
    const content = byTarget.get(target);
    if (content === undefined) return { target, status: 'missing' };
    return {
      target,
      status: computeSha256(content) === expectedHash ? 'clean' : 'modified',
    };
  });
}

export function runDoctorChecks(cwd: string): { ok: boolean; issues: string[] } {
  const rootDir = path.resolve(cwd);
  const issues: string[] = [];
  let v2Path: string;
  let v1Path: string;
  try {
    v2Path = assertSafeFileConfinement(rootDir, 'tessera.config.json');
    v1Path = assertSafeFileConfinement(rootDir, 'tessera.json');
  } catch (err) {
    return {
      ok: false,
      issues: [err instanceof Error ? err.message : String(err)],
    };
  }

  if (!fs.existsSync(v2Path) && !fs.existsSync(v1Path)) {
    issues.push('Missing tessera.json. Run `tessera init` to configure this project.');
    return { ok: false, issues };
  }

  if (fs.existsSync(v1Path) && !fs.existsSync(v2Path)) {
    try {
      const raw = JSON.parse(fs.readFileSync(v1Path, 'utf8'));
      TesseraConfigSchema.parse(raw);
    } catch (err) {
      issues.push(`Invalid tessera.json: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  const validation = validateProjectInstallation(rootDir);
  for (const issue of validation.issues) {
    if (issue.severity === 'error') {
      issues.push(issue.message);
    }
  }

  return { ok: issues.length === 0, issues };
}

// ============================================================
// Phase 8 Commander.js CLI Engine
// ============================================================
export interface CliIo {
  stdout: (line: string) => void;
  stderr: (line: string) => void;
  setExitCode: (code: number) => void;
}

const defaultIo: CliIo = {
  stdout: (line) => console.log(line),
  stderr: (line) => console.error(line),
  setExitCode: (code) => {
    process.exitCode = code;
  },
};

interface GlobalCliOpts {
  yes?: boolean;
  dryRun?: boolean;
  verbose?: boolean;
  force?: boolean;
  registry?: string;
  cwd?: string;
  skipInstall?: boolean;
}

export function createCliProgram(io: CliIo = defaultIo): Command {
  const program = new Command();

  program
    .name('tessera-ui')
    .description('Tessera UI component registry & intelligent project CLI')
    .version(CLI_VERSION)
    .option('-y, --yes', 'Skip interactive confirmation prompts', false)
    .option('--dry-run', 'Preview planned changes without writing files', false)
    .option('--verbose', 'Print full diagnostic & dependency details', false)
    .option('-f, --force', 'Overwrite existing configuration or component files', false)
    .option('--registry <location>', 'Path or HTTPS URL to a Tessera registry')
    .option('--cwd <dir>', 'Working directory of target project')
    .option('--skip-install', 'Skip running package manager install for external npm deps', false);

  const getGlobals = (): GlobalCliOpts => program.opts<GlobalCliOpts>();
  const getCwd = (): string => path.resolve(getGlobals().cwd ?? process.cwd());

  program
    .command('init')
    .description('Detect project framework/styling and initialize tessera.config.json')
    .option('--mode <mode>', 'Distribution mode (npm-full | npm-hybrid | copy-source)')
    .option('--theme <theme>', 'Initial theme preset (e.g. modern-light, midnight, aurora)')
    .option('--motion <mode>', 'Motion mode (css-only | motion-lazy | motion-full | none)')
    .option('--channel <channel>', 'Release channel (stable | beta | experimental)')
    .action(
      (cmdOpts: {
        mode?: DistributionMode;
        theme?: string;
        motion?: MotionMode;
        channel?: RegistryChannel;
      }) => {
        const globals = getGlobals();
        const cwd = getCwd();
        try {
          const result = initTesseraProject(cwd, {
            distributionMode: cmdOpts.mode,
            theme: cmdOpts.theme,
            motionMode: cmdOpts.motion,
            channel: cmdOpts.channel,
            force: globals.force,
            dryRun: globals.dryRun,
          });

          if (!result.created && !result.overwritten) {
            io.stdout(
              pc.yellow(
                `Existing configuration found at ${path.basename(result.configPath)} (use --force to overwrite).`,
              ),
            );
          } else {
            io.stdout(
              pc.green(
                `${globals.dryRun ? '[dry-run] Would initialize' : 'Initialized'} ${path.basename(result.configPath)}`,
              ),
            );
          }

          io.stdout(
            `  Framework: ${result.detected.framework} | Language: ${result.detected.language} | Styling: ${result.detected.stylingMode} | PM: ${result.detected.packageManager}`,
          );
          if (globals.verbose) {
            io.stdout(`  CSS Entry: ${result.detected.cssEntry}`);
            io.stdout(`  Aliases: ${JSON.stringify(result.config.aliases)}`);
          }
        } catch (err) {
          io.stderr(pc.red(`init failed: ${err instanceof Error ? err.message : String(err)}`));
          io.setExitCode(1);
        }
      },
    );

  program
    .command('add')
    .description('Install one or more components, themes, animations, or blocks')
    .argument('<items...>', 'Item IDs or specifiers (e.g. button button@1.0.0 theme-midnight)')
    .option('--channel <channel>', 'Minimum release channel (stable | beta | experimental)')
    .option(
      '--conflict <strategy>',
      'Conflict strategy (overwrite | skip | merge | rename | abort)',
      'overwrite',
    )
    .option('--include-optional', 'Also install optional npm dependencies', false)
    .action(
      (
        items: string[],
        cmdOpts: {
          channel?: string;
          conflict: ConflictStrategy;
          includeOptional?: boolean;
        },
      ) => {
        const globals = getGlobals();
        const cwd = getCwd();
        try {
          const channel = cmdOpts.channel
            ? RegistryChannelSchema.parse(cmdOpts.channel)
            : undefined;
          const report = executeInstallation(cwd, items, {
            registryDir: globals.registry,
            channel,
            conflictStrategy: cmdOpts.conflict,
            force: globals.force,
            dryRun: globals.dryRun,
            skipNpmInstall: globals.skipInstall,
            includeOptional: cmdOpts.includeOptional,
            yes: globals.yes,
          });

          if (!report.ok) {
            io.stderr(
              pc.red(
                `Installation failed${report.rolledBack ? ' (rolled back cleanly)' : ''}: ${report.error ?? 'Unknown error'}`,
              ),
            );
            io.setExitCode(1);
            return;
          }

          for (const w of report.plan.warnings) {
            io.stdout(pc.yellow(`! ${w}`));
          }

          if (globals.dryRun) {
            io.stdout(pc.cyan(`[dry-run] Planned installation for: ${items.join(', ')}`));
            io.stdout(report.plan.formattedTree);
            for (const act of report.plan.fileActions) {
              io.stdout(`  [${act.action}] ${act.destinationPath}`);
            }
            return;
          }

          io.stdout(
            pc.green(
              `Installed ${report.plan.resolvedItems.map((i) => `${i.id}@${i.version}`).join(', ')}`,
            ),
          );
          if (globals.verbose) {
            io.stdout(`  Files written: ${report.writtenFiles.length}`);
            for (const f of report.writtenFiles) io.stdout(`    + ${f}`);
          }
          if (report.skippedFiles.length > 0 && globals.verbose) {
            io.stdout(`  Files unchanged/skipped: ${report.skippedFiles.length}`);
          }
          if (report.plan.missingNpmDependencies.length > 0 && globals.skipInstall) {
            io.stdout(
              pc.yellow(
                `  External npm packages needed: ${report.plan.missingNpmDependencies.join(', ')}`,
              ),
            );
          }
        } catch (err) {
          io.stderr(pc.red(`add failed: ${err instanceof Error ? err.message : String(err)}`));
          io.setExitCode(1);
        }
      },
    );

  program
    .command('search')
    .description('Search the Tessera UI registry by keyword, tag, alias, or category')
    .argument('<query>', 'Search term')
    .option('--category <category>', 'Filter by category')
    .option('--channel <channel>', 'Filter by channel')
    .option('--json', 'Emit JSON output', false)
    .action((query: string, cmdOpts: { category?: string; channel?: string; json?: boolean }) => {
      const globals = getGlobals();
      try {
        const registry = loadDefaultRegistry(globals.registry);
        const category: RegistryCategory | undefined = cmdOpts.category
          ? RegistryCategorySchema.parse(cmdOpts.category)
          : undefined;
        const channel: RegistryChannel | undefined = cmdOpts.channel
          ? RegistryChannelSchema.parse(cmdOpts.channel)
          : undefined;
        const matches = searchRegistry(registry.index, query, { category, channel });

        if (cmdOpts.json) {
          io.stdout(JSON.stringify(matches, null, 2));
          return;
        }

        if (matches.length === 0) {
          io.stdout(pc.yellow(`No registry items matched "${query}".`));
          return;
        }

        io.stdout(pc.cyan(`Found ${matches.length} item(s) matching "${query}":`));
        for (const item of matches) {
          io.stdout(
            `  ${pc.bold(item.id)} (${item.category} · v${item.latestVersion}) — ${item.description}`,
          );
        }
      } catch (err) {
        io.stderr(pc.red(`search failed: ${err instanceof Error ? err.message : String(err)}`));
        io.setExitCode(1);
      }
    });

  program
    .command('info')
    .description('Display full metadata, versions, exports, and dependencies for an item')
    .argument('<item>', 'Item ID or ID@version')
    .option('--json', 'Emit JSON output', false)
    .action((itemSpec: string, cmdOpts: { json?: boolean }) => {
      const globals = getGlobals();
      try {
        const registry = loadDefaultRegistry(globals.registry);
        const parsed = parseItemSpecifier(itemSpec);
        const manifest = getRegistryItemManifest(registry, parsed.id, parsed.range);
        if (!manifest) {
          io.stderr(pc.red(`Registry item "${itemSpec}" not found.`));
          io.setExitCode(1);
          return;
        }

        if (cmdOpts.json) {
          io.stdout(JSON.stringify(manifest, null, 2));
          return;
        }

        io.stdout(
          `${pc.bold(manifest.name)} (${manifest.id}@${manifest.version}) [${manifest.channel}]`,
        );
        io.stdout(
          `Category: ${manifest.category} | Type: ${manifest.type} | License: ${manifest.license}`,
        );
        io.stdout(`Description: ${manifest.description}`);
        if (manifest.aliases.length > 0) {
          io.stdout(`Aliases: ${manifest.aliases.join(', ')}`);
        }
        if (manifest.exports.length > 0) {
          io.stdout(`Exports: ${manifest.exports.join(', ')}`);
        }
        io.stdout(
          `Dependencies: ${manifest.dependencies.length > 0 ? manifest.dependencies.join(', ') : 'none'}`,
        );
        const ext = Object.entries(manifest.externalDependencies).map(([k, v]) => `${k}@${v}`);
        io.stdout(`NPM Dependencies: ${ext.length > 0 ? ext.join(', ') : 'none'}`);
        io.stdout(`Files: ${manifest.files.map((f) => f.target).join(', ')}`);
        if (manifest.deprecation?.deprecated) {
          io.stdout(pc.yellow(`DEPRECATED: ${manifest.deprecation.message ?? ''}`));
        }
      } catch (err) {
        io.stderr(pc.red(`info failed: ${err instanceof Error ? err.message : String(err)}`));
        io.setExitCode(1);
      }
    });

  program
    .command('list')
    .description('List available items in the Tessera UI registry')
    .option('--category <category>', 'Filter by category')
    .option('--channel <channel>', 'Filter by release channel')
    .option('--json', 'Emit JSON output', false)
    .action((cmdOpts: { category?: string; channel?: string; json?: boolean }) => {
      const globals = getGlobals();
      try {
        const registry = loadDefaultRegistry(globals.registry);
        const category = cmdOpts.category
          ? RegistryCategorySchema.parse(cmdOpts.category)
          : undefined;
        const channel = cmdOpts.channel ? RegistryChannelSchema.parse(cmdOpts.channel) : undefined;
        const items = searchRegistry(registry.index, '', { category, channel });

        if (cmdOpts.json) {
          io.stdout(JSON.stringify(items, null, 2));
          return;
        }

        io.stdout(
          pc.cyan(
            `Tessera UI Registry v${registry.index.registryVersion} (${items.length} items):`,
          ),
        );
        for (const item of items) {
          io.stdout(`  ${item.id.padEnd(28)} ${item.category.padEnd(22)} v${item.latestVersion}`);
        }
      } catch (err) {
        io.stderr(pc.red(`list failed: ${err instanceof Error ? err.message : String(err)}`));
        io.setExitCode(1);
      }
    });

  program
    .command('inspect')
    .description('Inspect the full transitive dependency DAG and planned files for an item')
    .argument('<item>', 'Item ID or ID@version')
    .option('--channel <channel>', 'Release channel', 'stable')
    .action((itemSpec: string, cmdOpts: { channel: string }) => {
      const globals = getGlobals();
      try {
        const registry = loadDefaultRegistry(globals.registry);
        const channel = RegistryChannelSchema.parse(cmdOpts.channel);
        const parsed = parseItemSpecifier(itemSpec);
        const canonical = registry.index.aliasMap[parsed.id] ?? parsed.id;
        const resolvedSpec = parsed.range ? `${canonical}@${parsed.range}` : canonical;

        const graph = resolveDependencyGraph([resolvedSpec], registry.manifestsById, {
          channel,
          aliasMap: registry.index.aliasMap,
        });

        io.stdout(pc.cyan(`Dependency Tree for ${itemSpec}:`));
        io.stdout(formatDependencyTree(graph.trees));
        io.stdout(
          `Install Order (${graph.items.length}): ${graph.items.map((i) => `${i.id}@${i.version}`).join(' -> ')}`,
        );
        const ext = Object.entries(graph.externalDependencies).map(([k, v]) => `${k}@${v}`);
        io.stdout(`External NPM Deps: ${ext.length > 0 ? ext.join(', ') : 'none'}`);
      } catch (err) {
        io.stderr(pc.red(`inspect failed: ${err instanceof Error ? err.message : String(err)}`));
        io.setExitCode(1);
      }
    });

  program
    .command('doctor')
    .description('Run diagnostic checks on project configuration, styling, and lockfile')
    .action(() => {
      const cwd = getCwd();
      const detected = detectProject(cwd);
      const report = runDoctorChecks(cwd);
      io.stdout(
        `Project: ${detected.name} (${detected.framework}, ${detected.language}, ${detected.stylingMode}, pm=${detected.packageManager})`,
      );
      if (report.ok) {
        io.stdout(pc.green('All Tessera UI configuration checks passed.'));
      } else {
        for (const issue of report.issues) {
          io.stderr(pc.red(`• ${issue}`));
        }
        io.setExitCode(1);
      }
    });

  program
    .command('validate')
    .description('Verify installed file checksums against .tessera/lock.json and check config')
    .action(() => {
      const cwd = getCwd();
      const validation = validateProjectInstallation(cwd);
      io.stdout(
        `Validated ${validation.checkedItems} item(s) across ${validation.checkedFiles} file(s).`,
      );
      for (const issue of validation.issues) {
        const prefix = issue.severity === 'error' ? pc.red('[ERROR]') : pc.yellow('[WARN]');
        io.stdout(`${prefix} ${issue.message}`);
      }
      if (!validation.ok) {
        io.setExitCode(1);
      } else {
        io.stdout(pc.green('Registry lockfile & project validation passed.'));
      }
    });

  program
    .command('update')
    .description('Update installed Tessera UI items to the latest compatible versions')
    .argument('[items...]', 'Optional specific item IDs to update (defaults to all installed)')
    .action((items: string[]) => {
      const globals = getGlobals();
      const cwd = getCwd();
      try {
        const report = updateInstalledItems(cwd, items, {
          registryDir: globals.registry,
          force: globals.force,
          dryRun: globals.dryRun,
          skipNpmInstall: globals.skipInstall,
        });
        if (!report.ok) {
          io.stderr(pc.red(`update failed: ${report.error ?? 'Unknown error'}`));
          io.setExitCode(1);
          return;
        }
        io.stdout(
          pc.green(
            `${globals.dryRun ? '[dry-run] Would update' : 'Updated'} ${report.plan.resolvedItems.length} item(s).`,
          ),
        );
      } catch (err) {
        io.stderr(pc.red(`update failed: ${err instanceof Error ? err.message : String(err)}`));
        io.setExitCode(1);
      }
    });

  program
    .command('migrate')
    .description('Preview or apply non-destructive configuration and import migrations')
    .option('--list', 'List available migrations', false)
    .option('--apply', 'Apply changes to disk (defaults to safe dry-run preview)', false)
    .option('--migration <id>', 'Run a specific migration by ID')
    .option('--json', 'Emit JSON report', false)
    .action((cmdOpts: { list?: boolean; apply?: boolean; migration?: string; json?: boolean }) => {
      const globals = getGlobals();
      const cwd = getCwd();
      try {
        if (cmdOpts.list) {
          if (cmdOpts.json) {
            io.stdout(JSON.stringify(AVAILABLE_MIGRATIONS, null, 2));
          } else {
            io.stdout(pc.cyan('Available Tessera UI migrations:'));
            for (const m of AVAILABLE_MIGRATIONS) {
              io.stdout(`  ${pc.bold(m.id)} (${m.fromVersion} -> ${m.toVersion}): ${m.title}`);
            }
          }
          return;
        }

        const report = runMigrations(cwd, {
          apply: Boolean(cmdOpts.apply) && !globals.dryRun,
          dryRun: Boolean(globals.dryRun) || !cmdOpts.apply,
          migrationId: cmdOpts.migration,
        });

        if (cmdOpts.json) {
          io.stdout(JSON.stringify(report, null, 2));
          return;
        }

        if (report.changes.length === 0) {
          io.stdout(pc.green('No migration changes needed for this project.'));
        } else {
          const prefix = report.dryRun ? '[dry-run] Planned' : 'Applied';
          io.stdout(pc.cyan(`${prefix} ${report.changes.length} migration change(s):`));
          for (const change of report.changes) {
            io.stdout(
              `  • [${change.migrationId}] ${change.action} ${change.relativePath} — ${change.summary}`,
            );
          }
          if (report.dryRun) {
            io.stdout(pc.yellow('Re-run with --apply to write these changes to disk.'));
          }
        }

        for (const warning of report.warnings) {
          io.stdout(pc.yellow(`! ${warning}`));
        }
      } catch (err) {
        io.stderr(pc.red(`migrate failed: ${err instanceof Error ? err.message : String(err)}`));
        io.setExitCode(1);
      }
    });

  return program;
}

export async function runCli(argv: string[], io: CliIo = defaultIo): Promise<number> {
  let exitCode = 0;
  const wrappedIo: CliIo = {
    stdout: io.stdout,
    stderr: io.stderr,
    setExitCode: (code) => {
      exitCode = code;
      io.setExitCode(code);
    },
  };
  const program = createCliProgram(wrappedIo);
  program.exitOverride((err) => {
    throw err;
  });
  try {
    await program.parseAsync(argv);
  } catch (err) {
    if (
      err &&
      typeof err === 'object' &&
      'exitCode' in err &&
      typeof (err as { exitCode: unknown }).exitCode === 'number'
    ) {
      exitCode = (err as { exitCode: number }).exitCode;
      io.setExitCode(exitCode);
    } else {
      wrappedIo.stderr(err instanceof Error ? err.message : String(err));
      exitCode = 1;
      io.setExitCode(1);
    }
  }
  return exitCode;
}
