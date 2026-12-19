import fs from 'node:fs';
import path from 'node:path';
import type { FrameworkTarget, StylingMode, TesseraConfigV2 } from '@tessera-ui/registry-schema';
import { TesseraConfigV2Schema, migrateV1ConfigToV2 } from '@tessera-ui/registry-schema';

export type PackageManager = 'pnpm' | 'bun' | 'yarn' | 'npm';

export interface AliasMapping {
  prefix: string;
  targetBase: string;
  components: string;
  primitives: string;
  utils: string;
  hooks: string;
  themes: string;
  animations: string;
  blocks: string;
}

export interface DetectedProject {
  rootDir: string;
  name: string;
  framework: FrameworkTarget;
  language: 'ts' | 'js';
  srcDir: boolean;
  stylingMode: StylingMode;
  tailwindVersion?: '4' | '3';
  cssEntry: string;
  cssEntryExists: boolean;
  packageManager: PackageManager;
  aliasMapping: AliasMapping;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  hasReact: boolean;
  reactVersion?: string;
  hasMotionPackage: boolean;
  hasLucideIcons: boolean;
  existingTesseraConfigPath?: string;
  existingTesseraConfig?: TesseraConfigV2;
  hasExistingThemeSetup: boolean;
  hasExistingAnimationSetup: boolean;
}

function stripJsonComments(input: string): string {
  // Strip block comments and line comments outside string literals
  let out = '';
  let inString = false;
  let escape = false;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i]!;
    const next = input[i + 1];
    if (inString) {
      out += ch;
      if (escape) {
        escape = false;
      } else if (ch === '\\') {
        escape = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += ch;
      continue;
    }
    if (ch === '/' && next === '/') {
      while (i < input.length && input[i] !== '\n') i += 1;
      out += '\n';
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < input.length && !(input[i] === '*' && input[i + 1] === '/')) i += 1;
      i += 1;
      continue;
    }
    out += ch;
  }
  // Remove trailing commas before } or ]
  return out.replace(/,\s*([}\]])/g, '$1');
}

function readJsonSafe<T>(filePath: string): T | null {
  if (!fs.existsSync(filePath)) return null;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(stripJsonComments(raw)) as T;
  } catch {
    return null;
  }
}

export function detectPackageManager(cwd: string): PackageManager {
  if (fs.existsSync(path.join(cwd, 'pnpm-lock.yaml'))) return 'pnpm';
  if (fs.existsSync(path.join(cwd, 'bun.lock')) || fs.existsSync(path.join(cwd, 'bun.lockb'))) {
    return 'bun';
  }
  if (fs.existsSync(path.join(cwd, 'yarn.lock'))) return 'yarn';
  if (fs.existsSync(path.join(cwd, 'package-lock.json'))) return 'npm';

  const pkg = readJsonSafe<{ packageManager?: string }>(path.join(cwd, 'package.json'));
  if (pkg?.packageManager) {
    if (pkg.packageManager.startsWith('pnpm')) return 'pnpm';
    if (pkg.packageManager.startsWith('bun')) return 'bun';
    if (pkg.packageManager.startsWith('yarn')) return 'yarn';
  }
  return 'npm';
}

export function getInstallCommand(pm: PackageManager, packages: string[]): string {
  const joined = packages.join(' ');
  switch (pm) {
    case 'pnpm':
      return `pnpm add ${joined}`;
    case 'bun':
      return `bun add ${joined}`;
    case 'yarn':
      return `yarn add ${joined}`;
    case 'npm':
      return `npm install ${joined}`;
  }
}

function anyExists(root: string, candidates: string[]): string | undefined {
  for (const rel of candidates) {
    if (fs.existsSync(path.join(root, rel))) return rel;
  }
  return undefined;
}

function detectFramework(
  root: string,
  allDeps: Record<string, string>,
  hasSrcDir: boolean,
): FrameworkTarget {
  const hasNext =
    Boolean(allDeps.next) ||
    Boolean(anyExists(root, ['next.config.ts', 'next.config.mjs', 'next.config.js']));

  if (hasNext) {
    const appRouterSignal = anyExists(root, [
      'src/app/layout.tsx',
      'src/app/layout.jsx',
      'src/app/layout.js',
      'src/app/page.tsx',
      'src/app/page.jsx',
      'app/layout.tsx',
      'app/layout.jsx',
      'app/layout.js',
      'app/page.tsx',
      'app/page.jsx',
    ]);
    if (appRouterSignal) return 'nextjs-app';

    const pagesRouterSignal = anyExists(root, [
      'src/pages/_app.tsx',
      'src/pages/_app.jsx',
      'src/pages/_app.js',
      'src/pages/index.tsx',
      'src/pages/index.jsx',
      'pages/_app.tsx',
      'pages/_app.jsx',
      'pages/_app.js',
      'pages/index.tsx',
      'pages/index.jsx',
    ]);
    if (pagesRouterSignal) return 'nextjs-pages';

    // Default to app router for modern Next.js unless pages/ exists
    return fs.existsSync(path.join(root, hasSrcDir ? 'src/pages' : 'pages'))
      ? 'nextjs-pages'
      : 'nextjs-app';
  }

  const hasVite =
    Boolean(allDeps.vite) ||
    Boolean(
      anyExists(root, ['vite.config.ts', 'vite.config.mts', 'vite.config.js', 'vite.config.mjs']),
    );
  if (hasVite) return 'react-vite';

  return 'react-custom';
}

function detectLanguage(root: string, allDeps: Record<string, string>): 'ts' | 'js' {
  if (fs.existsSync(path.join(root, 'tsconfig.json'))) return 'ts';
  if (allDeps.typescript) return 'ts';
  if (
    anyExists(root, [
      'src/App.tsx',
      'src/main.tsx',
      'src/app/layout.tsx',
      'app/layout.tsx',
      'pages/_app.tsx',
    ])
  ) {
    return 'ts';
  }
  return 'js';
}

function detectCssEntry(
  root: string,
  framework: FrameworkTarget,
  hasSrcDir: boolean,
): { cssEntry: string; exists: boolean } {
  const candidates = [
    'src/app/globals.css',
    'app/globals.css',
    'src/styles/globals.css',
    'styles/globals.css',
    'src/index.css',
    'src/styles/index.css',
    'src/App.css',
    'index.css',
  ];
  const found = anyExists(root, candidates);
  if (found) {
    return { cssEntry: found, exists: true };
  }

  if (framework === 'nextjs-app') {
    return { cssEntry: hasSrcDir ? 'src/app/globals.css' : 'app/globals.css', exists: false };
  }
  if (framework === 'nextjs-pages') {
    return { cssEntry: hasSrcDir ? 'src/styles/globals.css' : 'styles/globals.css', exists: false };
  }
  return { cssEntry: hasSrcDir ? 'src/index.css' : 'index.css', exists: false };
}

function detectStylingMode(
  root: string,
  allDeps: Record<string, string>,
  cssEntry: string,
  cssExists: boolean,
): { stylingMode: StylingMode; tailwindVersion?: '4' | '3' } {
  const cssContent = cssExists ? fs.readFileSync(path.join(root, cssEntry), 'utf8') : '';
  const twSpec = allDeps.tailwindcss ?? '';
  const hasTwVite = Boolean(allDeps['@tailwindcss/vite']);
  const hasTwPostcss = Boolean(allDeps['@tailwindcss/postcss']);

  if (
    hasTwVite ||
    hasTwPostcss ||
    /@import\s+["']tailwindcss["']/.test(cssContent) ||
    /(?:^|[\^~>=<\s])4\./.test(twSpec)
  ) {
    return { stylingMode: 'tailwind-v4', tailwindVersion: '4' };
  }

  const hasTw3Config = Boolean(
    anyExists(root, [
      'tailwind.config.ts',
      'tailwind.config.js',
      'tailwind.config.cjs',
      'tailwind.config.mjs',
    ]),
  );
  if (
    hasTw3Config ||
    /@tailwind\s+(?:base|components|utilities)/.test(cssContent) ||
    /(?:^|[\^~>=<\s])3\./.test(twSpec)
  ) {
    return { stylingMode: 'tailwind-v3', tailwindVersion: '3' };
  }

  if (twSpec) {
    return { stylingMode: 'tailwind-v4', tailwindVersion: '4' };
  }

  return { stylingMode: 'css-standalone' };
}

function detectAliases(root: string, hasSrcDir: boolean): AliasMapping {
  const defaultTargetBase = hasSrcDir ? 'src' : '.';
  const fallback: AliasMapping = {
    prefix: '@/',
    targetBase: defaultTargetBase,
    components: '@/components/ui',
    primitives: '@/components/primitives',
    utils: '@/lib/utils',
    hooks: '@/hooks',
    themes: '@/styles/themes',
    animations: '@/components/animations',
    blocks: '@/components/blocks',
  };

  const tsConfig = readJsonSafe<{ compilerOptions?: { paths?: Record<string, string[]> } }>(
    path.join(root, 'tsconfig.json'),
  );
  const jsConfig = readJsonSafe<{ compilerOptions?: { paths?: Record<string, string[]> } }>(
    path.join(root, 'jsconfig.json'),
  );
  const paths = tsConfig?.compilerOptions?.paths ?? jsConfig?.compilerOptions?.paths;
  if (!paths) return fallback;

  for (const [aliasKey, targets] of Object.entries(paths)) {
    if (aliasKey.endsWith('/*') && Array.isArray(targets) && targets[0]) {
      const prefix = aliasKey.slice(0, -1); // e.g. "@/" or "~/"
      const rawTarget = targets[0].replace(/^\.\//, '').replace(/\/?\*$/, '');
      const cleanPrefix = prefix.endsWith('/') ? prefix : `${prefix}/`;
      return {
        prefix: cleanPrefix,
        targetBase: rawTarget || '.',
        components: `${cleanPrefix}components/ui`,
        primitives: `${cleanPrefix}components/primitives`,
        utils: `${cleanPrefix}lib/utils`,
        hooks: `${cleanPrefix}hooks`,
        themes: `${cleanPrefix}styles/themes`,
        animations: `${cleanPrefix}components/animations`,
        blocks: `${cleanPrefix}components/blocks`,
      };
    }
  }

  return fallback;
}

export function resolveAliasToRelativeDir(aliasValue: string, aliasMapping: AliasMapping): string {
  const normalized = aliasValue.trim().replace(/\/+$/, '');
  if (normalized.startsWith(aliasMapping.prefix)) {
    const rest = normalized.slice(aliasMapping.prefix.length);
    const base = aliasMapping.targetBase === '.' ? '' : aliasMapping.targetBase;
    return base ? `${base}/${rest}` : rest;
  }
  if (normalized.startsWith('@/')) {
    const rest = normalized.slice(2);
    const base = aliasMapping.targetBase === '.' ? '' : aliasMapping.targetBase;
    return base ? `${base}/${rest}` : rest;
  }
  return normalized.replace(/^\.\//, '');
}

export function detectProject(cwd: string): DetectedProject {
  const rootDir = path.resolve(cwd);
  const pkg = readJsonSafe<{
    name?: string;
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  }>(path.join(rootDir, 'package.json'));

  const dependencies = pkg?.dependencies ?? {};
  const devDependencies = pkg?.devDependencies ?? {};
  const allDeps = { ...dependencies, ...devDependencies };

  const srcDir = fs.existsSync(path.join(rootDir, 'src'));
  const framework = detectFramework(rootDir, allDeps, srcDir);
  const language = detectLanguage(rootDir, allDeps);
  const { cssEntry, exists: cssEntryExists } = detectCssEntry(rootDir, framework, srcDir);
  const { stylingMode, tailwindVersion } = detectStylingMode(
    rootDir,
    allDeps,
    cssEntry,
    cssEntryExists,
  );
  const packageManager = detectPackageManager(rootDir);
  const aliasMapping = detectAliases(rootDir, srcDir);

  let existingTesseraConfigPath: string | undefined;
  let existingTesseraConfig: TesseraConfigV2 | undefined;
  const v2Path = path.join(rootDir, 'tessera.config.json');
  const v1Path = path.join(rootDir, 'tessera.json');
  if (fs.existsSync(v2Path)) {
    existingTesseraConfigPath = 'tessera.config.json';
    const parsed = readJsonSafe<unknown>(v2Path);
    if (parsed) {
      const res = TesseraConfigV2Schema.safeParse(parsed);
      if (res.success) existingTesseraConfig = res.data;
    }
  } else if (fs.existsSync(v1Path)) {
    existingTesseraConfigPath = 'tessera.json';
    const parsed = readJsonSafe<Record<string, unknown>>(v1Path);
    if (parsed) {
      existingTesseraConfig = migrateV1ConfigToV2(parsed);
    }
  }

  const cssContent = cssEntryExists ? fs.readFileSync(path.join(rootDir, cssEntry), 'utf8') : '';
  const hasExistingThemeSetup =
    /--ts-bg-canvas|--ts-accent-solid|data-theme/.test(cssContent) ||
    Boolean(allDeps['@tessera-ui/themes']);
  const hasExistingAnimationSetup = Boolean(
    allDeps.motion || allDeps['framer-motion'] || allDeps['@tessera-ui/motion'],
  );

  return {
    rootDir,
    name: pkg?.name ?? path.basename(rootDir),
    framework,
    language,
    srcDir,
    stylingMode,
    tailwindVersion,
    cssEntry,
    cssEntryExists,
    packageManager,
    aliasMapping,
    dependencies,
    devDependencies,
    hasReact: Boolean(allDeps.react),
    reactVersion: allDeps.react,
    hasMotionPackage: Boolean(allDeps.motion || allDeps['@tessera-ui/motion']),
    hasLucideIcons: Boolean(allDeps['lucide-react'] || allDeps['@tessera-ui/icons']),
    existingTesseraConfigPath,
    existingTesseraConfig,
    hasExistingThemeSetup,
    hasExistingAnimationSetup,
  };
}
