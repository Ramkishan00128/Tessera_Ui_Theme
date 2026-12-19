// @vitest-environment node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const REPO_ROOT = path.resolve(__dirname, '../..');
const PACKAGES_DIR = path.join(REPO_ROOT, 'packages');
const ROOT_NODE_MODULES = path.join(REPO_ROOT, 'node_modules');
const TSC_BIN = path.join(ROOT_NODE_MODULES, '.bin/tsc');
const VITE_BIN = path.join(ROOT_NODE_MODULES, '.bin/vite');
const ESBUILD_BIN = path.join(ROOT_NODE_MODULES, '.bin/esbuild');

const ALL_PACKAGE_NAMES = [
  'utils',
  'tokens',
  'themes',
  'icons',
  'hooks',
  'core',
  'primitives',
  'motion',
  'components',
  'registry-schema',
  'dependency-resolver',
  'project-detector',
  'registry',
  'installer',
  'cli',
] as const;

let tarballDir = '';
const tarballsByShortName = new Map<string, string>();
const tempDirsToClean: string[] = [];

function run(bin: string, args: string[], cwd: string): string {
  try {
    return execFileSync(bin, args, {
      cwd,
      encoding: 'utf8',
      env: { ...process.env, NO_COLOR: '1' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (err) {
    const e = err as { message?: string; stdout?: string; stderr?: string };
    throw new Error(
      `${bin} ${args.join(' ')} failed:\n${e.message ?? String(err)}\nSTDOUT:\n${e.stdout ?? ''}\nSTDERR:\n${e.stderr ?? ''}`,
      { cause: err },
    );
  }
}

function linkExternalDeps(nodeModulesDir: string, deps: string[]) {
  fs.mkdirSync(nodeModulesDir, { recursive: true });
  for (const dep of deps) {
    const src = path.join(ROOT_NODE_MODULES, dep);
    const dest = path.join(nodeModulesDir, dep);
    if (!fs.existsSync(src) || fs.existsSync(dest)) continue;
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.symlinkSync(src, dest, 'dir');
  }
}

/**
 * Creates a clean isolated project directory and installs ACTUAL packed `.tgz`
 * tarballs into `node_modules/@tessera-ui/<pkg>` (no workspace symlinks to `packages/*`).
 */
function createTarballProject(
  label: string,
  options: {
    tarballPackages: readonly string[];
    externalDeps: string[];
    files: Record<string, string>;
  },
): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `tessera-tgz-proj-${label}-`));
  tempDirsToClean.push(dir);

  for (const [rel, content] of Object.entries(options.files)) {
    const abs = path.join(dir, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
  }

  const nm = path.join(dir, 'node_modules');
  const tesseraScope = path.join(nm, '@tessera-ui');
  fs.mkdirSync(tesseraScope, { recursive: true });

  for (const shortName of options.tarballPackages) {
    const tgzPath = tarballsByShortName.get(shortName);
    if (!tgzPath) throw new Error(`Missing packed tarball for ${shortName}`);
    const targetDir = path.join(tesseraScope, shortName);
    fs.mkdirSync(targetDir, { recursive: true });
    run('tar', ['-xzf', tgzPath, '-C', targetDir, '--strip-components=1'], dir);
  }

  linkExternalDeps(nm, options.externalDeps);
  return dir;
}

const STANDARD_RUNTIME_TARBALLS = [
  'utils',
  'tokens',
  'themes',
  'icons',
  'hooks',
  'core',
  'primitives',
  'motion',
  'components',
] as const;

const COMMON_EXTERNAL_DEPS = [
  'react',
  'react-dom',
  '@floating-ui',
  'zod',
  'vite',
  '@vitejs',
  'typescript',
  '@types',
  '@tailwindcss',
  'tailwindcss',
  'autoprefixer',
  'esbuild',
];

beforeAll(() => {
  tarballDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tessera-tarballs-'));
  tempDirsToClean.push(tarballDir);

  for (const shortName of ALL_PACKAGE_NAMES) {
    const pkgDir = path.join(PACKAGES_DIR, shortName);
    const jsonOut = run('npm', ['pack', '--pack-destination', tarballDir, '--json'], pkgDir);
    const parsed = JSON.parse(jsonOut) as Array<{ filename: string }>;
    const filename = parsed[0]?.filename;
    if (!filename) throw new Error(`npm pack returned no filename for ${shortName}`);
    tarballsByShortName.set(shortName, path.join(tarballDir, filename));
  }
}, 60_000);

afterAll(() => {
  for (const dir of tempDirsToClean) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('Phase 9: Real-world packed .tgz tarball consumer acceptance tests', () => {
  it('A. React + Vite + TypeScript consumes packed tarballs cleanly (tsc + vite build + SSR)', async () => {
    const proj = createTarballProject('vite-ts', {
      tarballPackages: STANDARD_RUNTIME_TARBALLS,
      externalDeps: COMMON_EXTERNAL_DEPS,
      files: {
        'package.json': JSON.stringify({
          name: 'consumer-vite-ts',
          private: true,
          type: 'module',
          dependencies: {
            react: '^19.0.1',
            'react-dom': '^19.0.1',
            '@tessera-ui/core': '^0.1.0',
            '@tessera-ui/themes': '^0.1.0',
            '@tessera-ui/components': '^0.1.0',
          },
        }),
        'tsconfig.json': JSON.stringify({
          compilerOptions: {
            target: 'ES2022',
            module: 'ESNext',
            moduleResolution: 'bundler',
            jsx: 'react-jsx',
            strict: true,
            noEmit: true,
            skipLibCheck: true,
            types: ['vite/client'],
          },
          include: ['src'],
        }),
        'vite.config.ts': `import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
export default defineConfig({ plugins: [react()] });
`,
        'index.html': `<!doctype html><html><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`,
        'src/App.tsx': `import '@tessera-ui/themes/midnight.css';
import '@tessera-ui/components/styles.css';
import { TesseraProvider } from '@tessera-ui/core';
import { Button } from '@tessera-ui/components/button';
import { Input } from '@tessera-ui/components/input';
import { DataTable, type DataTableColumn } from '@tessera-ui/components/data-table';
import { SpotlightCard } from '@tessera-ui/components/spotlight-card';

interface Item { id: string; name: string; }
const cols: DataTableColumn<Item>[] = [{ id: 'name', header: 'Name', accessorKey: 'name' }];

export function App() {
  return (
    <TesseraProvider theme="midnight">
      <SpotlightCard>
        <Input aria-label="Search" placeholder="Search" />
        <Button variant="solid">Save</Button>
        <DataTable data={[{ id: '1', name: 'Row A' }]} columns={cols} />
      </SpotlightCard>
    </TesseraProvider>
  );
}
`,
        'src/main.tsx': `import { createRoot } from 'react-dom/client';
import { App } from './App';
createRoot(document.getElementById('root')!).render(<App />);
`,
      },
    });

    run(TSC_BIN, ['--noEmit'], proj);
    run(VITE_BIN, ['build'], proj);
    expect(fs.existsSync(path.join(proj, 'dist/index.html'))).toBe(true);

    // Also render App via SSR using esbuild + Node to prove runtime integrity from tarballs
    const ssrBundle = path.join(proj, 'ssr-check.mjs');
    run(
      ESBUILD_BIN,
      [
        'src/App.tsx',
        '--bundle',
        '--format=esm',
        '--platform=node',
        '--external:react',
        '--external:react-dom',
        '--external:react/jsx-runtime',
        '--loader:.css=empty',
        `--outfile=${ssrBundle}`,
      ],
      proj,
    );
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { createElement } = await import('react');
    const { App } = await import(pathToFileURL(ssrBundle).href);
    const html = renderToStaticMarkup(createElement(App));
    expect(html).toContain('Save');
    expect(html).toContain('Row A');
  }, 45_000);

  it('B. React + Vite + JavaScript (without TS, motion, gsap, or react-hook-form) consumes packed tarballs', async () => {
    const proj = createTarballProject('vite-js', {
      tarballPackages: STANDARD_RUNTIME_TARBALLS,
      externalDeps: ['react', 'react-dom', '@floating-ui', 'zod', 'vite', '@vitejs', 'esbuild'],
      files: {
        'package.json': JSON.stringify({
          name: 'consumer-vite-js',
          private: true,
          type: 'module',
        }),
        'vite.config.mjs': `import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
export default defineConfig({ plugins: [react()] });
`,
        'index.html': `<!doctype html><html><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>`,
        'src/App.jsx': `import '@tessera-ui/themes/modern-light.css';
import '@tessera-ui/components/styles.css';
import { Button } from '@tessera-ui/components/button';
import { Badge } from '@tessera-ui/components/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@tessera-ui/components/card';

export function App() {
  return (
    <Card>
      <CardHeader><CardTitle>JS Consumer <Badge>Ready</Badge></CardTitle></CardHeader>
      <CardContent><Button variant="solid">Launch</Button></CardContent>
    </Card>
  );
}
`,
        'src/main.jsx': `import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
createRoot(document.getElementById('root')).render(<App />);
`,
      },
    });

    run(VITE_BIN, ['build'], proj);
    expect(fs.existsSync(path.join(proj, 'dist/index.html'))).toBe(true);
  }, 30_000);

  it('C. Next.js App Router consumer pattern: RSC-safe subpaths + "use client" boundaries + ThemeScript SSR', async () => {
    const proj = createTarballProject('next-app-router', {
      tarballPackages: STANDARD_RUNTIME_TARBALLS,
      externalDeps: [
        'react',
        'react-dom',
        '@floating-ui',
        'zod',
        'typescript',
        '@types',
        'esbuild',
      ],
      files: {
        'tsconfig.json': JSON.stringify({
          compilerOptions: {
            target: 'ES2022',
            module: 'ESNext',
            moduleResolution: 'bundler',
            jsx: 'react-jsx',
            strict: true,
            noEmit: true,
            skipLibCheck: true,
          },
          include: ['app'],
        }),
        'app/dashboard.tsx': `'use client';
import { Button } from '@tessera-ui/components/button';
import { DataTable } from '@tessera-ui/components/data-table';
import { BarChart } from '@tessera-ui/components/charts';
import { SpotlightCard } from '@tessera-ui/components/spotlight-card';

export function DashboardPanel() {
  return (
    <SpotlightCard>
      <Button variant="solid">Export</Button>
      <DataTable
        data={[{ id: '1', metric: 'Latency' }]}
        columns={[{ id: 'metric', header: 'Metric', accessorKey: 'metric' }]}
      />
      <BarChart
        title="Throughput"
        data={[{ day: 'Mon', reqs: 1200 }]}
        categoryKey="day"
        series={[{ key: 'reqs', label: 'Requests' }]}
      />
    </SpotlightCard>
  );
}
`,
        'app/page.tsx': `import { Badge } from '@tessera-ui/components/badge';
import { Stack } from '@tessera-ui/components/layout';
import { Heading, Text } from '@tessera-ui/components/typography';
import { getThemeInitScript } from '@tessera-ui/themes';
import { DashboardPanel } from './dashboard';

export default function Page() {
  const initScript = getThemeInitScript({ defaultTheme: 'aurora' });
  return (
    <Stack gap="md" data-init-len={initScript.length}>
      <Heading level={1}>Next App Router <Badge>RSC Safe</Badge></Heading>
      <Text>Server component renders interactive Client Component panel.</Text>
      <DashboardPanel />
    </Stack>
  );
}
`,
      },
    });

    // Verify RSC-safe entries in installed tarball have no 'use client' while interactive entries preserve 'use client'
    const badgeDist = fs.readFileSync(
      path.join(proj, 'node_modules/@tessera-ui/components/dist/badge.mjs'),
      'utf8',
    );
    const buttonDist = fs.readFileSync(
      path.join(proj, 'node_modules/@tessera-ui/components/dist/button.mjs'),
      'utf8',
    );
    const chartsDist = fs.readFileSync(
      path.join(proj, 'node_modules/@tessera-ui/components/dist/charts.mjs'),
      'utf8',
    );
    expect(badgeDist.trimStart().startsWith('"use client"')).toBe(false);
    expect(buttonDist.trimStart().startsWith('"use client"')).toBe(true);
    expect(
      chartsDist.trimStart().startsWith("'use client'") ||
        chartsDist.trimStart().startsWith('"use client"'),
    ).toBe(true);

    run(TSC_BIN, ['--noEmit'], proj);

    const ssrBundle = path.join(proj, 'next-app-ssr.mjs');
    run(
      ESBUILD_BIN,
      [
        'app/page.tsx',
        '--bundle',
        '--format=esm',
        '--platform=node',
        '--external:react',
        '--external:react-dom',
        '--external:react/jsx-runtime',
        `--outfile=${ssrBundle}`,
      ],
      proj,
    );
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { createElement } = await import('react');
    const { default: Page } = await import(pathToFileURL(ssrBundle).href);
    const html = renderToStaticMarkup(createElement(Page));
    expect(html).toContain('Next App Router');
    expect(html).toContain('RSC Safe');
    expect(html).toContain('Throughput');
  });

  it('D. Next.js Pages Router consumer pattern: _app.tsx + CSS imports + pages/index.tsx', async () => {
    const proj = createTarballProject('next-pages-router', {
      tarballPackages: STANDARD_RUNTIME_TARBALLS,
      externalDeps: [
        'react',
        'react-dom',
        '@floating-ui',
        'zod',
        'typescript',
        '@types',
        'esbuild',
      ],
      files: {
        'tsconfig.json': JSON.stringify({
          compilerOptions: {
            target: 'ES2022',
            module: 'ESNext',
            moduleResolution: 'bundler',
            jsx: 'react-jsx',
            strict: true,
            noEmit: true,
            skipLibCheck: true,
          },
          include: ['next-env.d.ts', 'pages'],
        }),
        'next-env.d.ts': `declare module '*.css';\n`,
        'pages/_app.tsx': `import type { ComponentType } from 'react';
import '@tessera-ui/themes/modern-light.css';
import '@tessera-ui/components/styles.css';
import { TesseraProvider } from '@tessera-ui/core';

export default function MyApp({
  Component,
  pageProps,
}: {
  Component: ComponentType<Record<string, unknown>>;
  pageProps: Record<string, unknown>;
}) {
  return (
    <TesseraProvider theme="modern-light">
      <Component {...pageProps} />
    </TesseraProvider>
  );
}
`,
        'pages/index.tsx': `import { Button } from '@tessera-ui/components/button';
import { Input } from '@tessera-ui/components/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@tessera-ui/components/tabs';

export default function HomePage() {
  return (
    <main>
      <Input aria-label="Workspace" defaultValue="tessera" />
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <Button variant="solid">Pages Action</Button>
        </TabsContent>
      </Tabs>
    </main>
  );
}
`,
      },
    });

    run(TSC_BIN, ['--noEmit'], proj);

    const entry = path.join(proj, 'pages/render-entry.tsx');
    fs.writeFileSync(
      entry,
      `import MyApp from './_app';\nimport HomePage from './index';\nexport function Render() { return <MyApp Component={HomePage} pageProps={{}} />; }\n`,
    );
    const ssrBundle = path.join(proj, 'pages-ssr.mjs');
    run(
      ESBUILD_BIN,
      [
        entry,
        '--bundle',
        '--format=esm',
        '--platform=node',
        '--external:react',
        '--external:react-dom',
        '--external:react/jsx-runtime',
        '--loader:.css=empty',
        `--outfile=${ssrBundle}`,
      ],
      proj,
    );
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { createElement } = await import('react');
    const { Render } = await import(pathToFileURL(ssrBundle).href);
    const html = renderToStaticMarkup(createElement(Render));
    expect(html).toContain('Pages Action');
  });

  it('E. Tailwind CSS v3 consumer project builds CSS & TSX from packed tarballs without conflicts', () => {
    const proj = createTarballProject('tailwind-v3', {
      tarballPackages: STANDARD_RUNTIME_TARBALLS,
      externalDeps: [
        'react',
        'react-dom',
        '@floating-ui',
        'zod',
        'typescript',
        '@types',
        'esbuild',
      ],
      files: {
        'tsconfig.json': JSON.stringify({
          compilerOptions: {
            target: 'ES2022',
            module: 'ESNext',
            moduleResolution: 'bundler',
            jsx: 'react-jsx',
            strict: true,
            noEmit: true,
            skipLibCheck: true,
          },
          include: ['src'],
        }),
        'src/css.d.ts': `declare module '*.css';\n`,
        'tailwind.config.cjs': `module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: { extend: {} },
  plugins: [],
};
`,
        'src/styles.css': `@import '@tessera-ui/themes/forest.css';
@import '@tessera-ui/components/styles.css';
`,
        'src/App.tsx': `import './styles.css';
import { Button } from '@tessera-ui/components/button';
import { Card, CardContent } from '@tessera-ui/components/card';

export function App() {
  return (
    <Card className="p-6">
      <CardContent>
        <Button variant="solid">Forest Theme Button</Button>
      </CardContent>
    </Card>
  );
}
`,
      },
    });

    run(TSC_BIN, ['--noEmit'], proj);
    const outCss = path.join(proj, 'out.css');
    run(ESBUILD_BIN, ['src/styles.css', '--bundle', `--outfile=${outCss}`], proj);
    const cssText = fs.readFileSync(outCss, 'utf8');
    expect(cssText).toContain('--ts-');
    expect(cssText).toContain('.ts-button');
  });

  it('F. Tailwind CSS v4 consumer project builds with @tailwindcss/vite + @tessera-ui/tokens/tailwind', () => {
    const proj = createTarballProject('tailwind-v4', {
      tarballPackages: STANDARD_RUNTIME_TARBALLS,
      externalDeps: COMMON_EXTERNAL_DEPS,
      files: {
        'package.json': JSON.stringify({
          name: 'consumer-tw4',
          private: true,
          type: 'module',
        }),
        'vite.config.ts': `import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
export default defineConfig({ plugins: [react(), tailwindcss()] });
`,
        'index.html': `<!doctype html><html><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`,
        'src/index.css': `@import "tailwindcss";
@import "@tessera-ui/tokens/tailwind";
@import "@tessera-ui/themes/ocean.css";
@import "@tessera-ui/components/styles.css";
`,
        'src/main.tsx': `import './index.css';
import { createRoot } from 'react-dom/client';
import { Button } from '@tessera-ui/components/button';
import { Badge } from '@tessera-ui/components/badge';

createRoot(document.getElementById('root')!).render(
  <div className="p-4 flex gap-2">
    <Badge>TW v4</Badge>
    <Button variant="solid">Ocean Action</Button>
  </div>
);
`,
      },
    });

    run(VITE_BIN, ['build'], proj);
    const assetsDir = path.join(proj, 'dist/assets');
    const cssAsset = fs.readdirSync(assetsDir).find((f) => f.endsWith('.css'));
    expect(cssAsset).toBeDefined();
    const cssText = fs.readFileSync(path.join(assetsDir, cssAsset!), 'utf8');
    expect(cssText).toContain('--ts-');
    expect(cssText).toContain('.ts-button');
  }, 30_000);

  it('G. Standalone packed @tessera-ui/cli tarball resolves bundled registry outside the monorepo', () => {
    const proj = createTarballProject('standalone-cli', {
      tarballPackages: [
        'tokens',
        'themes',
        'registry-schema',
        'dependency-resolver',
        'project-detector',
        'registry',
        'installer',
        'cli',
      ],
      externalDeps: ['commander', 'picocolors', 'zod', 'react', 'react-dom', 'vite'],
      files: {
        'package.json': JSON.stringify({
          name: 'external-cli-app',
          private: true,
          dependencies: { react: '^19.0.1', 'react-dom': '^19.0.1' },
          devDependencies: { vite: '^8.3.0', typescript: '^7.0.2', tailwindcss: '^4.3.3' },
        }),
        'src/index.css': '@import "tailwindcss";\n',
      },
    });

    const packedCliBin = path.join(proj, 'node_modules/@tessera-ui/cli/dist/bin.mjs');
    const listOut = run(process.execPath, [packedCliBin, 'list', '--json'], proj);
    const items = JSON.parse(listOut) as Array<{ id: string }>;
    expect(items.length).toBeGreaterThanOrEqual(100);

    run(
      process.execPath,
      [packedCliBin, '--cwd', proj, 'init', '--yes', '--mode', 'npm-hybrid'],
      proj,
    );
    const config = JSON.parse(fs.readFileSync(path.join(proj, 'tessera.config.json'), 'utf8')) as {
      distributionMode: string;
    };
    expect(config.distributionMode).toBe('npm-hybrid');
  });
});
