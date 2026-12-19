// @vitest-environment node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { build } from 'esbuild';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const ROOT_DIR = path.resolve(__dirname, '../..');

const PACKAGES_TO_PACK = [
  'utils',
  'tokens',
  'themes',
  'icons',
  'hooks',
  'core',
  'primitives',
  'motion',
  'components',
];

let workDir = '';
const unpackedByPkg = new Map<string, string>();

function extractTarballToNodeModules(pkgDirName: string, targetNodeModules: string) {
  const pkgSrcDir = path.join(ROOT_DIR, 'packages', pkgDirName);
  const pkgJson = JSON.parse(fs.readFileSync(path.join(pkgSrcDir, 'package.json'), 'utf8')) as {
    name: string;
  };
  const packOut = execFileSync('npm', ['pack', '--pack-destination', workDir], {
    cwd: pkgSrcDir,
    encoding: 'utf8',
  }).trim();
  const tgzName = packOut.split(/\r?\n/).pop()!.trim();
  const tgzPath = path.join(workDir, tgzName);
  expect(fs.existsSync(tgzPath)).toBe(true);

  const scopeAndName = pkgJson.name.split('/');
  const destDir = path.join(targetNodeModules, ...scopeAndName);
  fs.mkdirSync(destDir, { recursive: true });
  execFileSync('tar', ['-xzf', tgzPath, '-C', destDir, '--strip-components=1']);
  unpackedByPkg.set(pkgJson.name, destDir);
}

beforeAll(() => {
  workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tessera-p11-tgz-'));
  const sharedNodeModules = path.join(workDir, 'consumer', 'node_modules');
  fs.mkdirSync(sharedNodeModules, { recursive: true });

  // Symlink external runtime dependencies & peers (excluding optional motion/gsap/rhf)
  const depsToLink = [
    { name: 'react', from: ROOT_DIR },
    { name: 'react-dom', from: ROOT_DIR },
    { name: 'lucide-react', from: ROOT_DIR },
    { name: 'zod', from: ROOT_DIR },
    { name: '@floating-ui/dom', from: path.join(ROOT_DIR, 'packages/primitives') },
    { name: '@floating-ui/core', from: path.join(ROOT_DIR, 'packages/primitives') },
    { name: '@floating-ui/utils', from: path.join(ROOT_DIR, 'packages/primitives') },
  ];
  for (const dep of depsToLink) {
    try {
      const localReq = createRequire(path.join(dep.from, 'package.json'));
      const pkgJsonPath = localReq.resolve(`${dep.name}/package.json`);
      const pkgRealDir = path.dirname(pkgJsonPath);
      const targetPath = path.join(sharedNodeModules, ...dep.name.split('/'));
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      fs.symlinkSync(pkgRealDir, targetPath, 'dir');
    } catch {
      // Fall back to direct root node_modules if hoisted
      const direct = path.join(ROOT_DIR, 'node_modules', ...dep.name.split('/'));
      if (fs.existsSync(direct)) {
        const targetPath = path.join(sharedNodeModules, ...dep.name.split('/'));
        fs.mkdirSync(path.dirname(targetPath), { recursive: true });
        fs.symlinkSync(direct, targetPath, 'dir');
      }
    }
  }

  for (const pkg of PACKAGES_TO_PACK) {
    extractTarballToNodeModules(pkg, sharedNodeModules);
  }
}, 60_000);

afterAll(() => {
  if (workDir) {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
});

describe('Phase 11 Packed .tgz Tarball Consumer & Framework Verification', () => {
  it('installs packed .tgz tarballs into an isolated consumer and verifies exports, Tailwind v4 tokens, and use-client directives', () => {
    for (const [name, dir] of unpackedByPkg.entries()) {
      expect(fs.existsSync(path.join(dir, 'package.json'))).toBe(true);
      expect(fs.existsSync(path.join(dir, 'dist'))).toBe(true);
      expect(fs.existsSync(path.join(dir, 'src'))).toBe(false);
      if (name === '@tessera-ui/components') {
        const buttonMjs = fs.readFileSync(path.join(dir, 'dist', 'button.mjs'), 'utf8');
        expect(buttonMjs).toMatch(/^['"]use client['"]/);
        expect(fs.existsSync(path.join(dir, 'dist', 'styles.css'))).toBe(true);
      }
      if (name === '@tessera-ui/themes') {
        const css = fs.readFileSync(path.join(dir, 'dist', 'modern-light.css'), 'utf8');
        expect(css).toContain('--ts-accent-solid');
      }
    }
  });

  it('bundles and renders a TypeScript + Vite style consumer from real .tgz tarballs without optional motion/rhf peers', async () => {
    const consumerDir = path.join(workDir, 'consumer');
    const entryTsx = path.join(consumerDir, 'vite-ts-app.tsx');
    fs.writeFileSync(
      entryTsx,
      `
      import '@tessera-ui/tokens/css';
      import '@tessera-ui/themes/modern-light.css';
      import '@tessera-ui/components/styles.css';
      import { TesseraProvider } from '@tessera-ui/core';
      import { Button } from '@tessera-ui/components/button';
      import { Badge } from '@tessera-ui/components/badge';
      import { Input } from '@tessera-ui/components/input';
      import { renderToStaticMarkup } from 'react-dom/server';

      export function renderApp() {
        return renderToStaticMarkup(
          <TesseraProvider theme="modern-light" colorScheme="light">
            <main>
              <Badge tone="success">Tarball TS</Badge>
              <Input aria-label="Filter" placeholder="Search..." />
              <Button variant="solid">Ship Release</Button>
            </main>
          </TesseraProvider>,
        );
      }
      console.log(renderApp());
      `,
      'utf8',
    );

    const outJs = path.join(consumerDir, 'dist-ts.cjs');
    await build({
      entryPoints: [entryTsx],
      outfile: outJs,
      bundle: true,
      format: 'cjs',
      platform: 'node',
      jsx: 'automatic',
      absWorkingDir: consumerDir,
      external: ['motion', 'motion/react', 'gsap', 'react-hook-form', 'zod'],
      loader: { '.css': 'empty' },
    });

    const stdout = execFileSync('node', [outJs], { cwd: consumerDir, encoding: 'utf8' });
    expect(stdout).toContain('Tarball TS');
    expect(stdout).toContain('Ship Release');
    expect(stdout).toContain('data-theme="modern-light"');
  });

  it('bundles and renders a plain JavaScript (.jsx) consumer from real .tgz tarballs', async () => {
    const consumerDir = path.join(workDir, 'consumer');
    const entryJsx = path.join(consumerDir, 'vite-js-app.jsx');
    fs.writeFileSync(
      entryJsx,
      `
      import { TesseraProvider } from '@tessera-ui/core';
      import { TesseraMotionProvider } from '@tessera-ui/motion';
      import { Button, Card, CardHeader, CardTitle, CardContent } from '@tessera-ui/components';
      import { renderToStaticMarkup } from 'react-dom/server';

      const html = renderToStaticMarkup(
        <TesseraProvider theme="midnight" colorScheme="dark">
          <TesseraMotionProvider>
            <Card>
              <CardHeader><CardTitle>Tarball JS</CardTitle></CardHeader>
              <CardContent><Button variant="outline">JS Action</Button></CardContent>
            </Card>
          </TesseraMotionProvider>
        </TesseraProvider>,
      );
      console.log(html);
      `,
      'utf8',
    );

    const outJs = path.join(consumerDir, 'dist-js.cjs');
    await build({
      entryPoints: [entryJsx],
      outfile: outJs,
      bundle: true,
      format: 'cjs',
      platform: 'node',
      jsx: 'automatic',
      absWorkingDir: consumerDir,
      external: ['motion', 'motion/react', 'gsap', 'react-hook-form', 'zod'],
    });

    const stdout = execFileSync('node', [outJs], { cwd: consumerDir, encoding: 'utf8' });
    expect(stdout).toContain('Tarball JS');
    expect(stdout).toContain('JS Action');
    expect(stdout).toContain('data-theme="midnight"');
  });

  it('verifies RSC-safe token/theme utilities execute cleanly on Next.js App Router server environments without DOM globals', async () => {
    const consumerDir = path.join(workDir, 'consumer');
    const serverEntry = path.join(consumerDir, 'next-rsc-server.ts');
    fs.writeFileSync(
      serverEntry,
      `
      import { resolveSemanticTokens } from '@tessera-ui/themes';
      import { validateContrastPairs } from '@tessera-ui/tokens';
      const tokens = resolveSemanticTokens('high-contrast', 'dark');
      const audits = validateContrastPairs(tokens);
      if (!audits.every((a) => a.passes)) {
        throw new Error('High contrast audit failed in server environment');
      }
      console.log(JSON.stringify({ count: audits.length, bg: tokens['bg-canvas'] }));
      `,
      'utf8',
    );

    const outServer = path.join(consumerDir, 'dist-rsc.mjs');
    await build({
      entryPoints: [serverEntry],
      outfile: outServer,
      bundle: true,
      format: 'esm',
      platform: 'node',
      absWorkingDir: consumerDir,
    });

    const stdout = execFileSync('node', [outServer], { cwd: consumerDir, encoding: 'utf8' });
    const parsed = JSON.parse(stdout) as { count: number; bg: string };
    expect(parsed.count).toBeGreaterThan(0);
    expect(parsed.bg).toContain('oklch');
  });
});
