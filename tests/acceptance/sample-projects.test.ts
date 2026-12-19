// @vitest-environment node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { build as esbuildBuild } from 'esbuild';

const REPO_ROOT = path.resolve(__dirname, '../..');
const CLI_BIN = path.join(REPO_ROOT, 'packages/cli/dist/bin.mjs');
const TSC_BIN = path.join(REPO_ROOT, 'node_modules/.bin/tsc');
const VITE_BIN = path.join(REPO_ROOT, 'node_modules/.bin/vite');
const ROOT_NODE_MODULES = path.join(REPO_ROOT, 'node_modules');

function runBin(bin: string, args: string[], cwd: string): string {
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
      `${e.message ?? String(err)}\nSTDOUT:\n${e.stdout ?? ''}\nSTDERR:\n${e.stderr ?? ''}`,
      { cause: err },
    );
  }
}

function runCliSubprocess(cwd: string, args: string[]): string {
  return runBin(process.execPath, [CLI_BIN, '--cwd', cwd, ...args], REPO_ROOT);
}

function scaffoldProject(name: string, files: Record<string, string>): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `tessera-acc-${name}-`));
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(dir, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
  }
  // Link workspace node_modules so real tsc, vite, react, react-dom, @floating-ui/dom, tailwindcss resolve offline
  fs.symlinkSync(ROOT_NODE_MODULES, path.join(dir, 'node_modules'), 'dir');
  return dir;
}

const TS_APP_DEMO = (
  uiPrefix: string,
  isNextClient = false,
) => `${isNextClient ? "'use client';\n" : ''}
import { useState } from 'react';
import { Button } from '${uiPrefix}/button';
import { Input } from '${uiPrefix}/input';
import { DataTable, type DataTableColumn } from '${uiPrefix}/data-table';
import { SpotlightCard } from '${uiPrefix}/spotlight-card';

interface UserRow {
  id: string;
  name: string;
  role: string;
}

const ROWS: UserRow[] = [
  { id: '1', name: 'Ada Lovelace', role: 'Architect' },
  { id: '2', name: 'Grace Hopper', role: 'Compiler Lead' },
];

const COLUMNS: DataTableColumn<UserRow>[] = [
  { id: 'name', header: 'Name', accessorKey: 'name', sortable: true },
  { id: 'role', header: 'Role', accessorKey: 'role' },
];

export function DemoPage() {
  const [query, setQuery] = useState('');
  return (
    <main>
      <SpotlightCard>
        <h1>Tessera Acceptance</h1>
        <Input
          aria-label="Filter users"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search..."
        />
        <Button variant="solid">Apply Filter</Button>
      </SpotlightCard>
      <DataTable data={ROWS} columns={COLUMNS} getRowId={(r) => r.id} />
    </main>
  );
}
`;

const JS_APP_DEMO = (
  uiPrefix: string,
  isNextClient = false,
) => `${isNextClient ? "'use client';\n" : ''}
import { useState } from 'react';
import { Button } from '${uiPrefix}/button';
import { Input } from '${uiPrefix}/input';
import { DataTable } from '${uiPrefix}/data-table';
import { SpotlightCard } from '${uiPrefix}/spotlight-card';

const ROWS = [
  { id: '1', name: 'Ada Lovelace', role: 'Architect' },
  { id: '2', name: 'Grace Hopper', role: 'Compiler Lead' },
];

const COLUMNS = [
  { id: 'name', header: 'Name', accessorKey: 'name', sortable: true },
  { id: 'role', header: 'Role', accessorKey: 'role' },
];

export function DemoPage() {
  const [query, setQuery] = useState('');
  return (
    <main>
      <SpotlightCard>
        <h1>Tessera Acceptance</h1>
        <Input
          aria-label="Filter users"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search..."
        />
        <Button variant="solid">Apply Filter</Button>
      </SpotlightCard>
      <DataTable data={ROWS} columns={COLUMNS} getRowId={(r) => r.id} />
    </main>
  );
}
`;

async function verifyRuntimeRenderFromBundle(entryFile: string, outDir: string): Promise<string> {
  const outFile = path.join(outDir, 'ssr-verify.mjs');
  const absEntry = path.resolve(entryFile);
  const projectRoot = path.dirname(outDir);
  const harnessEntry = path.join(outDir, 'ssr-harness.mjs');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    harnessEntry,
    `import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DemoPage } from ${JSON.stringify(absEntry)};
export function renderDemo() {
  return renderToStaticMarkup(React.createElement(DemoPage));
}
`,
    'utf8',
  );

  await esbuildBuild({
    entryPoints: [harnessEntry],
    outfile: outFile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    jsx: 'automatic',
    absWorkingDir: projectRoot,
    external: ['react', 'react-dom', 'react-dom/server', 'react/jsx-runtime'],
  });

  const mod = (await import(pathToFileURL(outFile).href)) as { renderDemo: () => string };
  const html = mod.renderDemo();
  expect(html).toContain('Tessera Acceptance');
  expect(html).toContain('Apply Filter');
  expect(html).toContain('Ada Lovelace');
  expect(html).toContain('ts-spotlight-card');
  return html;
}

describe('Phase 8 Acceptance — 6 Real-World Sample Projects', () => {
  it('Project A: React + Vite + TypeScript', async () => {
    const dir = scaffoldProject('proj-a', {
      'package.json': JSON.stringify({
        name: 'sample-vite-ts',
        type: 'module',
        dependencies: {
          react: '^19.0.1',
          'react-dom': '^19.0.1',
          '@floating-ui/dom': '^1.8.0',
        },
        devDependencies: {
          vite: '^8.3.0',
          '@vitejs/plugin-react': '^6.1.1',
          typescript: '^7.0.2',
          '@types/react': '^19.3.0',
          '@types/react-dom': '^19.3.0',
        },
      }),
      'tsconfig.json': JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          paths: { '@/*': ['./src/*'] },
        },
        include: ['src'],
      }),
      'vite.config.ts': `import react from '@vitejs/plugin-react';\nimport { defineConfig } from 'vite';\nexport default defineConfig({ plugins: [react()] });\n`,
      'src/vite-env.d.ts': '/// <reference types="vite/client" />\n',
      'index.html':
        '<!doctype html><html><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>',
      'src/index.css': ':root { font-family: system-ui; }\n',
      'src/App.tsx': TS_APP_DEMO('./components/ui'),
      'src/main.tsx': `import './index.css';\nimport { createRoot } from 'react-dom/client';\nimport { DemoPage } from './App';\ncreateRoot(document.getElementById('root')!).render(<DemoPage />);\n`,
    });

    try {
      const initOut = runCliSubprocess(dir, ['init', '--yes']);
      expect(initOut).toContain('react-vite');
      expect(initOut).toContain('Language: ts');

      runCliSubprocess(dir, [
        'add',
        'button',
        'input',
        'data-table',
        'spotlight-card',
        'theme-midnight',
        '--yes',
        '--skip-install',
      ]);
      expect(runCliSubprocess(dir, ['validate'])).toContain('passed');
      expect(runCliSubprocess(dir, ['doctor'])).toContain('passed');

      runBin(TSC_BIN, ['--noEmit'], dir);
      runBin(VITE_BIN, ['build'], dir);
      expect(fs.existsSync(path.join(dir, 'dist/index.html'))).toBe(true);

      await verifyRuntimeRenderFromBundle(path.join(dir, 'src/App.tsx'), path.join(dir, '.verify'));
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 15_000);

  it('Project B: React + Vite + JavaScript', async () => {
    const dir = scaffoldProject('proj-b', {
      'package.json': JSON.stringify({
        name: 'sample-vite-js',
        type: 'module',
        dependencies: {
          react: '^19.0.1',
          'react-dom': '^19.0.1',
          '@floating-ui/dom': '^1.8.0',
        },
        devDependencies: {
          vite: '^8.3.0',
          '@vitejs/plugin-react': '^6.1.1',
        },
      }),
      'jsconfig.json': JSON.stringify({
        compilerOptions: { paths: { '@/*': ['./src/*'] } },
      }),
      'vite.config.js': `import react from '@vitejs/plugin-react';\nimport { defineConfig } from 'vite';\nexport default defineConfig({ plugins: [react()] });\n`,
      'index.html':
        '<!doctype html><html><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>',
      'src/index.css': 'body { margin: 0; }\n',
      'src/App.jsx': JS_APP_DEMO('./components/ui'),
      'src/main.jsx': `import './index.css';\nimport { createRoot } from 'react-dom/client';\nimport { DemoPage } from './App';\ncreateRoot(document.getElementById('root')).render(<DemoPage />);\n`,
    });

    try {
      const initOut = runCliSubprocess(dir, ['init', '--yes']);
      expect(initOut).toContain('react-vite');
      expect(initOut).toContain('Language: js');

      runCliSubprocess(dir, [
        'add',
        'button',
        'input',
        'data-table',
        'spotlight-card',
        'theme-aurora',
        '--yes',
        '--skip-install',
      ]);
      expect(fs.existsSync(path.join(dir, 'src/components/ui/button.jsx'))).toBe(true);
      expect(fs.existsSync(path.join(dir, 'src/components/ui/data-table.jsx'))).toBe(true);
      expect(runCliSubprocess(dir, ['validate'])).toContain('passed');

      runBin(VITE_BIN, ['build'], dir);
      expect(fs.existsSync(path.join(dir, 'dist/index.html'))).toBe(true);

      await verifyRuntimeRenderFromBundle(path.join(dir, 'src/App.jsx'), path.join(dir, '.verify'));
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 15_000);

  it('Project C: Next.js App Router + TypeScript', async () => {
    const dir = scaffoldProject('proj-c', {
      'package.json': JSON.stringify({
        name: 'sample-next-app-ts',
        type: 'module',
        dependencies: {
          next: '^15.2.0',
          react: '^19.0.1',
          'react-dom': '^19.0.1',
          '@floating-ui/dom': '^1.8.0',
        },
        devDependencies: {
          typescript: '^7.0.2',
          '@types/react': '^19.3.0',
          '@types/react-dom': '^19.3.0',
        },
      }),
      'tsconfig.json': JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          paths: { '@/*': ['./src/*'] },
        },
        include: ['src'],
      }),
      'next.config.mjs': 'export default { reactStrictMode: true };\n',
      'src/next-env.d.ts': 'declare module "*.css";\n',
      'src/app/globals.css': 'html, body { margin: 0; }\n',
      'src/app/layout.tsx': `import './globals.css';\nimport type { ReactNode } from 'react';\nexport default function RootLayout({ children }: { children: ReactNode }) { return <html lang="en" data-theme="obsidian"><body>{children}</body></html>; }\n`,
      'src/app/page.tsx': TS_APP_DEMO('../components/ui', true),
    });

    try {
      const initOut = runCliSubprocess(dir, ['init', '--yes']);
      expect(initOut).toContain('nextjs-app');

      runCliSubprocess(dir, [
        'add',
        'button',
        'input',
        'data-table',
        'spotlight-card',
        'magnetic-button',
        'theme-obsidian',
        '--yes',
        '--skip-install',
      ]);
      expect(runCliSubprocess(dir, ['validate'])).toContain('passed');
      expect(fs.readFileSync(path.join(dir, 'src/app/globals.css'), 'utf8')).toContain(
        '../styles/themes/obsidian.css',
      );

      runBin(TSC_BIN, ['--noEmit'], dir);
      await esbuildBuild({
        entryPoints: [path.join(dir, 'src/app/globals.css')],
        outfile: path.join(dir, '.verify/app-globals.css'),
        bundle: true,
      });
      await verifyRuntimeRenderFromBundle(
        path.join(dir, 'src/app/page.tsx'),
        path.join(dir, '.verify'),
      );
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 15_000);

  it('Project D: Next.js Pages Router', async () => {
    const dir = scaffoldProject('proj-d', {
      'package.json': JSON.stringify({
        name: 'sample-next-pages',
        type: 'module',
        dependencies: {
          next: '^15.2.0',
          react: '^19.0.1',
          'react-dom': '^19.0.1',
          '@floating-ui/dom': '^1.8.0',
        },
        devDependencies: {
          typescript: '^7.0.2',
          '@types/react': '^19.3.0',
          '@types/react-dom': '^19.3.0',
        },
      }),
      'tsconfig.json': JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          paths: { '@/*': ['./*'] },
        },
        include: ['pages', 'components', 'lib', 'hooks', 'next-env.d.ts'],
      }),
      'next.config.mjs': 'export default { reactStrictMode: true };\n',
      'next-env.d.ts': 'declare module "*.css";\n',
      'styles/globals.css': 'body { margin: 0; }\n',
      'pages/_app.tsx': `import '../styles/globals.css';\nimport type { ComponentType } from 'react';\nexport default function App({ Component, pageProps }: { Component: ComponentType<Record<string, unknown>>; pageProps: Record<string, unknown> }) { return <Component {...pageProps} />; }\n`,
      'pages/index.tsx': TS_APP_DEMO('../components/ui', false),
    });

    try {
      const initOut = runCliSubprocess(dir, ['init', '--yes']);
      expect(initOut).toContain('nextjs-pages');

      runCliSubprocess(dir, [
        'add',
        'button',
        'input',
        'data-table',
        'spotlight-card',
        'perspective-card',
        'theme-glass',
        '--yes',
        '--skip-install',
      ]);
      expect(runCliSubprocess(dir, ['validate'])).toContain('passed');
      expect(fs.existsSync(path.join(dir, 'components/ui/button.tsx'))).toBe(true);

      runBin(TSC_BIN, ['--noEmit'], dir);
      await esbuildBuild({
        entryPoints: [path.join(dir, 'styles/globals.css')],
        outfile: path.join(dir, '.verify/pages-globals.css'),
        bundle: true,
      });
      await verifyRuntimeRenderFromBundle(
        path.join(dir, 'pages/index.tsx'),
        path.join(dir, '.verify'),
      );
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 15_000);

  it('Project E: React + Vite + Tailwind CSS v4', async () => {
    const dir = scaffoldProject('proj-e', {
      'package.json': JSON.stringify({
        name: 'sample-vite-tw4',
        type: 'module',
        dependencies: {
          react: '^19.0.1',
          'react-dom': '^19.0.1',
          '@floating-ui/dom': '^1.8.0',
        },
        devDependencies: {
          vite: '^8.3.0',
          '@vitejs/plugin-react': '^6.1.1',
          '@tailwindcss/vite': '^4.3.3',
          tailwindcss: '^4.3.3',
          typescript: '^7.0.2',
          '@types/react': '^19.3.0',
          '@types/react-dom': '^19.3.0',
        },
      }),
      'tsconfig.json': JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          paths: { '@/*': ['./src/*'] },
        },
        include: ['src'],
      }),
      'vite.config.ts': `import tailwindcss from '@tailwindcss/vite';\nimport react from '@vitejs/plugin-react';\nimport { defineConfig } from 'vite';\nexport default defineConfig({ plugins: [react(), tailwindcss()] });\n`,
      'src/vite-env.d.ts': '/// <reference types="vite/client" />\n',
      'index.html':
        '<!doctype html><html><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>',
      'src/index.css': '@import "tailwindcss";\n',
      'src/App.tsx': TS_APP_DEMO('./components/ui'),
      'src/main.tsx': `import './index.css';\nimport { createRoot } from 'react-dom/client';\nimport { DemoPage } from './App';\ncreateRoot(document.getElementById('root')!).render(<DemoPage />);\n`,
    });

    try {
      const initOut = runCliSubprocess(dir, ['init', '--yes']);
      expect(initOut).toContain('tailwind-v4');

      runCliSubprocess(dir, [
        'add',
        'button',
        'input',
        'data-table',
        'spotlight-card',
        'theme-ocean',
        '--yes',
        '--skip-install',
      ]);
      expect(runCliSubprocess(dir, ['validate'])).toContain('passed');

      const css = fs.readFileSync(path.join(dir, 'src/index.css'), 'utf8');
      expect(css.startsWith('@import "tailwindcss";')).toBe(true);
      expect(css).toContain('tessera-tokens.css');

      runBin(TSC_BIN, ['--noEmit'], dir);
      runBin(VITE_BIN, ['build'], dir);
      expect(fs.existsSync(path.join(dir, 'dist/index.html'))).toBe(true);

      await verifyRuntimeRenderFromBundle(path.join(dir, 'src/App.tsx'), path.join(dir, '.verify'));
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 15_000);

  it('Project F: Next.js with Tailwind CSS v3', async () => {
    const dir = scaffoldProject('proj-f', {
      'package.json': JSON.stringify({
        name: 'sample-next-tw3',
        type: 'module',
        dependencies: {
          next: '^15.2.0',
          react: '^19.0.1',
          'react-dom': '^19.0.1',
          '@floating-ui/dom': '^1.8.0',
        },
        devDependencies: {
          tailwindcss: '^3.4.17',
          typescript: '^7.0.2',
          '@types/react': '^19.3.0',
          '@types/react-dom': '^19.3.0',
        },
      }),
      'tailwind.config.js': `export default { content: ['./src/**/*.{ts,tsx}'], theme: { extend: {} }, plugins: [] };\n`,
      'tsconfig.json': JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          paths: { '@/*': ['./src/*'] },
        },
        include: ['src'],
      }),
      'next.config.mjs': 'export default { reactStrictMode: true };\n',
      'src/next-env.d.ts': 'declare module "*.css";\n',
      'src/app/globals.css': '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n',
      'src/app/layout.tsx': `import './globals.css';\nimport type { ReactNode } from 'react';\nexport default function RootLayout({ children }: { children: ReactNode }) { return <html lang="en" data-theme="forest"><body>{children}</body></html>; }\n`,
      'src/app/page.tsx': TS_APP_DEMO('../components/ui', true),
    });

    try {
      const initOut = runCliSubprocess(dir, ['init', '--yes']);
      expect(initOut).toContain('nextjs-app');
      expect(initOut).toContain('tailwind-v3');

      runCliSubprocess(dir, [
        'add',
        'button',
        'input',
        'data-table',
        'spotlight-card',
        'theme-forest',
        '--yes',
        '--skip-install',
      ]);
      expect(runCliSubprocess(dir, ['validate'])).toContain('passed');

      const css = fs.readFileSync(path.join(dir, 'src/app/globals.css'), 'utf8');
      const importIdx = css.indexOf('@import "../styles/tessera-tokens.css"');
      const twBaseIdx = css.indexOf('@tailwind base;');
      expect(importIdx).toBeGreaterThanOrEqual(0);
      expect(importIdx).toBeLessThan(twBaseIdx);

      runBin(TSC_BIN, ['--noEmit'], dir);
      await verifyRuntimeRenderFromBundle(
        path.join(dir, 'src/app/page.tsx'),
        path.join(dir, '.verify'),
      );
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 15_000);
});
