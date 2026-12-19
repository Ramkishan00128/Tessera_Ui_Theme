import fs from 'node:fs';
import path from 'node:path';
import {
  TesseraConfigV2Schema,
  assertSafeFileConfinement,
  migrateV1ConfigToV2,
} from '@tessera-ui/registry-schema';

export interface MigrationDefinition {
  id: string;
  title: string;
  fromVersion: string;
  toVersion: string;
  description: string;
}

export interface MigrationChange {
  migrationId: string;
  filePath: string;
  relativePath: string;
  action: 'create' | 'modify';
  summary: string;
  beforePreview?: string;
  afterPreview: string;
  applied: boolean;
}

export interface MigrationReport {
  ok: boolean;
  dryRun: boolean;
  migrationsChecked: string[];
  changes: MigrationChange[];
  warnings: string[];
}

export const AVAILABLE_MIGRATIONS: MigrationDefinition[] = [
  {
    id: 'v1-config-to-v2',
    title: 'Migrate tessera.json (v1) to tessera.config.json (v2)',
    fromVersion: '0.x / CLI v1',
    toVersion: '1.0.0 / Schema v2.0.0',
    description:
      'Upgrades legacy tessera.json configuration into tessera.config.json using schemaVersion 2.0.0 while preserving existing aliases, theme, and mode settings.',
  },
  {
    id: 'rhf-subpath-import',
    title: 'Move RhfFormField imports to @tessera-ui/components/rhf',
    fromVersion: '0.1.0-alpha',
    toVersion: '0.1.0',
    description:
      'Rewrites root @tessera-ui/components imports of RhfFormField to @tessera-ui/components/rhf so react-hook-form stays strictly optional.',
  },
  {
    id: 'react19-compat-audit',
    title: 'Audit React >=19.0.0 peer requirement',
    fromVersion: 'React 18',
    toVersion: 'React >=19.0.0',
    description:
      'Checks consumer package.json react/react-dom versions and reports if React 18 needs upgrading for React 19 ref-as-prop support.',
  },
];

const IGNORE_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  '.next',
  '.turbo',
  'build',
  'coverage',
]);

const SOURCE_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mts', '.mjs']);

function walkSourceFiles(rootDir: string): string[] {
  const results: string[] = [];
  const stack = [rootDir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) {
        if (!IGNORE_DIRS.has(entry.name)) {
          stack.push(path.join(current, entry.name));
        }
      } else if (entry.isFile() && SOURCE_EXTENSIONS.has(path.extname(entry.name))) {
        const candidate = path.join(current, entry.name);
        const rel = path.relative(rootDir, candidate).split(path.sep).join('/');
        assertSafeFileConfinement(rootDir, rel);
        results.push(candidate);
      }
    }
  }
  return results.sort();
}

export function rewriteRhfImports(source: string): { changed: boolean; next: string } {
  const importRegex =
    /^import\s+(type\s+)?\{([^}]*)\}\s+from\s+(['"])@tessera-ui\/components\3\s*;?/gm;

  let changed = false;
  const next = source.replace(
    importRegex,
    (fullMatch, typePrefix: string | undefined, specifiersRaw: string, quote: string) => {
      const specifiers = specifiersRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const hasRhf = specifiers.some((s) => /\bRhfFormField\b/.test(s));
      if (!hasRhf) return fullMatch;

      changed = true;
      const rhfSpecs = specifiers.filter((s) => /\b(RhfFormField|RhfFormFieldProps)\b/.test(s));
      const coreSpecs = specifiers.filter((s) => !/\b(RhfFormField|RhfFormFieldProps)\b/.test(s));
      const prefix = typePrefix ? 'import type ' : 'import ';

      const lines: string[] = [];
      if (coreSpecs.length > 0) {
        lines.push(
          `${prefix}{ ${coreSpecs.join(', ')} } from ${quote}@tessera-ui/components${quote};`,
        );
      }
      lines.push(
        `${prefix}{ ${rhfSpecs.join(', ')} } from ${quote}@tessera-ui/components/rhf${quote};`,
      );
      return lines.join('\n');
    },
  );

  return { changed, next };
}

export function runMigrations(
  cwd: string,
  options: { apply?: boolean; dryRun?: boolean; migrationId?: string } = {},
): MigrationReport {
  const rootDir = path.resolve(cwd);
  const dryRun = options.dryRun === true || options.apply !== true;
  const selectedIds = options.migrationId
    ? AVAILABLE_MIGRATIONS.filter((m) => m.id === options.migrationId).map((m) => m.id)
    : AVAILABLE_MIGRATIONS.map((m) => m.id);

  if (options.migrationId && selectedIds.length === 0) {
    throw new Error(
      `Unknown migration "${options.migrationId}". Available: ${AVAILABLE_MIGRATIONS.map((m) => m.id).join(', ')}`,
    );
  }

  const changes: MigrationChange[] = [];
  const warnings: string[] = [];

  if (selectedIds.includes('v1-config-to-v2')) {
    const v1Path = assertSafeFileConfinement(rootDir, 'tessera.json');
    const v2Path = assertSafeFileConfinement(rootDir, 'tessera.config.json');
    if (fs.existsSync(v1Path) && !fs.existsSync(v2Path)) {
      const rawText = fs.readFileSync(v1Path, 'utf8');
      const v1Parsed = JSON.parse(rawText) as Record<string, unknown>;
      const themeName =
        typeof v1Parsed.theme === 'string' && v1Parsed.theme === 'architect'
          ? 'modern-light'
          : typeof v1Parsed.theme === 'string'
            ? v1Parsed.theme
            : 'modern-light';

      const v2Config = TesseraConfigV2Schema.parse(
        migrateV1ConfigToV2({
          distributionMode: v1Parsed.distributionMode as
            'npm-full' | 'npm-hybrid' | 'copy-source' | undefined,
          stylingMode: v1Parsed.stylingMode as
            'tailwind-v4' | 'tailwind-v3' | 'css-standalone' | undefined,
          motionMode:
            v1Parsed.motionMode === 'none' ||
            v1Parsed.motionMode === 'css-only' ||
            v1Parsed.motionMode === 'motion-lazy'
              ? v1Parsed.motionMode
              : undefined,
          theme: themeName,
          aliases: v1Parsed.aliases as
            { components?: string; primitives?: string; utils?: string } | undefined,
          registries: v1Parsed.registries as Record<string, string> | undefined,
        }),
      );

      const formatted = `${JSON.stringify(v2Config, null, 2)}\n`;
      if (!dryRun) {
        fs.writeFileSync(v2Path, formatted, 'utf8');
      }
      changes.push({
        migrationId: 'v1-config-to-v2',
        filePath: v2Path,
        relativePath: 'tessera.config.json',
        action: 'create',
        summary: 'Generated tessera.config.json (schema v2.0.0) from legacy tessera.json',
        beforePreview: rawText.trim(),
        afterPreview: formatted.trim(),
        applied: !dryRun,
      });
    }
  }

  if (selectedIds.includes('rhf-subpath-import') && fs.existsSync(rootDir)) {
    const files = walkSourceFiles(rootDir);
    for (const filePath of files) {
      const content = fs.readFileSync(filePath, 'utf8');
      if (!content.includes('@tessera-ui/components') || !content.includes('RhfFormField')) {
        continue;
      }
      const rewritten = rewriteRhfImports(content);
      if (!rewritten.changed) continue;
      if (!dryRun) {
        fs.writeFileSync(filePath, rewritten.next, 'utf8');
      }
      changes.push({
        migrationId: 'rhf-subpath-import',
        filePath,
        relativePath: path.relative(rootDir, filePath),
        action: 'modify',
        summary: 'Moved RhfFormField import to @tessera-ui/components/rhf',
        beforePreview: content.slice(0, 400),
        afterPreview: rewritten.next.slice(0, 400),
        applied: !dryRun,
      });
    }
  }

  if (selectedIds.includes('react19-compat-audit')) {
    const pkgPath = assertSafeFileConfinement(rootDir, 'package.json');
    if (fs.existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as {
          dependencies?: Record<string, string>;
          devDependencies?: Record<string, string>;
        };
        const reactVer = pkg.dependencies?.react ?? pkg.devDependencies?.react;
        if (reactVer && /(^|[~^>=<\s])18(\.|$)/.test(reactVer)) {
          warnings.push(
            `Detected react "${reactVer}" in package.json. @tessera-ui/components requires react ^19.0.0 (upgrade react and react-dom to ^19.0.0).`,
          );
        }
      } catch {
        warnings.push('Could not parse package.json during react19-compat-audit.');
      }
    }
  }

  return {
    ok: true,
    dryRun,
    migrationsChecked: selectedIds,
    changes,
    warnings,
  };
}
