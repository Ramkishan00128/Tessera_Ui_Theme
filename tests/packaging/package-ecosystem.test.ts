// @vitest-environment node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import zlib from 'node:zlib';
import { build as esbuildBuild } from 'esbuild';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

const REPO_ROOT = path.resolve(__dirname, '../..');
const PACKAGES_DIR = path.join(REPO_ROOT, 'packages');

const EXPECTED_PACKAGES = [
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

function collectExportFileTargets(pkg: Record<string, unknown>): string[] {
  const out = new Set<string>();
  const walk = (node: unknown) => {
    if (typeof node === 'string') {
      out.add(node.replace(/^\.\//, ''));
    } else if (node && typeof node === 'object') {
      for (const value of Object.values(node)) walk(value);
    }
  };
  walk(pkg.exports);
  if (typeof pkg.bin === 'string') out.add(pkg.bin.replace(/^\.\//, ''));
  if (pkg.bin && typeof pkg.bin === 'object') {
    for (const value of Object.values(pkg.bin as Record<string, string>)) {
      out.add(value.replace(/^\.\//, ''));
    }
  }
  return [...out];
}

describe('Phase 9: NPM package ecosystem, exports, tree-shaking, optional peers & SSR', () => {
  it('validates all 15 package manifests, SemVer internal deps, and compiled export targets', () => {
    expect(
      fs
        .readdirSync(PACKAGES_DIR)
        .filter((d) => fs.existsSync(path.join(PACKAGES_DIR, d, 'package.json')))
        .sort(),
    ).toEqual([...EXPECTED_PACKAGES].sort());

    for (const dir of EXPECTED_PACKAGES) {
      const pkgDir = path.join(PACKAGES_DIR, dir);
      const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8')) as Record<
        string,
        unknown
      >;

      expect(pkg.name).toBe(`@tessera-ui/${dir}`);
      expect(pkg.license).toBe('Apache-2.0');
      expect(pkg.type).toBe('module');
      expect(pkg.author).toBe('Tessera UI Contributors');
      expect(pkg.homepage).toBe('https://tessera-ui.dev');
      expect((pkg.publishConfig as Record<string, unknown>)?.access).toBe('public');
      expect((pkg.publishConfig as Record<string, unknown>)?.provenance).toBe(true);
      expect(fs.existsSync(path.join(pkgDir, 'README.md'))).toBe(true);

      // Internal deps must never use '*' or 'workspace:*'
      for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies'] as const) {
        const deps = (pkg[field] as Record<string, string> | undefined) ?? {};
        for (const [depName, range] of Object.entries(deps)) {
          if (depName.startsWith('@tessera-ui/')) {
            expect(range).toMatch(/^\^\d+\.\d+\.\d+/);
          }
        }
      }

      // Every declared export & bin file must exist on disk in dist/
      for (const relTarget of collectExportFileTargets(pkg)) {
        const fullTarget = path.join(pkgDir, relTarget);
        expect(fs.existsSync(fullTarget), `Missing export target ${dir}/${relTarget}`).toBe(true);
      }
    }
  });

  it('passes release verification script checks (versions, bundle budgets, tarballs)', () => {
    const out = execFileSync(
      'node',
      [path.join(REPO_ROOT, 'tooling/release-checks.mjs'), 'release-dry-run'],
      {
        cwd: REPO_ROOT,
        encoding: 'utf8',
      },
    );
    expect(out).toContain('All SemVer version compatibility checks passed.');
    expect(out).toContain(
      'All bundle size budgets and optional dependency isolation checks passed.',
    );
    expect(out).toContain('All 15 package tarballs passed integrity inspection.');
  }, 30_000);

  it('preserves "use client" on interactive entry points while keeping RSC-safe display entries clean', () => {
    const clientEntries = [
      'packages/core/dist/index.mjs',
      'packages/hooks/dist/index.mjs',
      'packages/motion/dist/index.mjs',
      'packages/primitives/dist/index.mjs',
      'packages/components/dist/button.mjs',
      'packages/components/dist/card.mjs',
      'packages/components/dist/dialog.mjs',
      'packages/components/dist/input.mjs',
      'packages/components/dist/tabs.mjs',
      'packages/components/dist/charts.mjs',
      'packages/components/dist/data.mjs',
      'packages/components/dist/interactions.mjs',
      'packages/components/dist/signature.mjs',
      'packages/components/dist/spotlight-card.mjs',
      'packages/components/dist/data-table.mjs',
      'packages/components/dist/rhf.mjs',
    ];

    for (const rel of clientEntries) {
      const head = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8').trimStart();
      expect(
        head.startsWith('"use client"') || head.startsWith("'use client'"),
        `${rel} should start with "use client"`,
      ).toBe(true);
    }

    const rscSafeEntries = [
      'packages/components/dist/badge.mjs',
      'packages/components/dist/separator.mjs',
      'packages/components/dist/layout.mjs',
      'packages/components/dist/typography.mjs',
    ];

    for (const rel of rscSafeEntries) {
      const code = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8').trimStart();
      expect(
        code.startsWith('"use client"') || code.startsWith("'use client'"),
        `${rel} must remain RSC-safe (no "use client")`,
      ).toBe(false);
    }
  });

  it('tree-shakes modular component imports cleanly without pulling unrelated modules or optional peers', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tessera-treeshake-'));
    try {
      const buttonEntry = path.join(tmpDir, 'button-only.mjs');
      fs.writeFileSync(
        buttonEntry,
        `import { Button } from ${JSON.stringify(path.join(PACKAGES_DIR, 'components/dist/button.mjs'))};\nconsole.log(Button);\n`,
      );

      const result = await esbuildBuild({
        entryPoints: [buttonEntry],
        bundle: true,
        write: false,
        format: 'esm',
        minify: true,
        treeShaking: true,
        external: ['react', 'react-dom', 'react/jsx-runtime', '@floating-ui/dom'],
      });

      const bundled = result.outputFiles[0]!.text;
      const gzipped = zlib.gzipSync(Buffer.from(bundled), { level: 9 }).length;
      expect(gzipped).toBeLessThan(8500);
      expect(bundled).not.toContain('DataTable');
      expect(bundled).not.toContain('BarChart');
      expect(bundled).not.toContain('SpotlightCard');
      expect(bundled).not.toContain('framer-motion');
      expect(bundled).not.toContain('react-hook-form');
      expect(bundled).not.toContain('gsap');

      // Also verify signature chunk no longer statically bundles framer-motion (~367 KB prior to fix)
      const sigFiles = fs
        .readdirSync(path.join(PACKAGES_DIR, 'components/dist'))
        .filter((f) => f.startsWith('signature-') && f.endsWith('.mjs'));
      expect(sigFiles.length).toBeGreaterThan(0);
      const sigBytes = fs.statSync(path.join(PACKAGES_DIR, 'components/dist', sigFiles[0]!)).size;
      expect(sigBytes).toBeLessThan(40_000);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('surfaces clear optional dependency errors and works smoothly without motion/gsap/react-hook-form', async () => {
    const framerDist = fs.readFileSync(path.join(PACKAGES_DIR, 'motion/dist/framer.mjs'), 'utf8');
    const gsapDist = fs.readFileSync(path.join(PACKAGES_DIR, 'motion/dist/gsap.mjs'), 'utf8');
    expect(framerDist).toContain('npm install motion');
    expect(gsapDist).toContain('npm install gsap');

    const rootIndexDist = fs.readFileSync(
      path.join(PACKAGES_DIR, 'components/dist/index.mjs'),
      'utf8',
    );
    expect(rootIndexDist).not.toContain('react-hook-form');
  });

  it('renders RSC-safe and interactive built components cleanly in pure Node SSR (window === undefined)', async () => {
    expect(typeof window).toBe('undefined');

    const coreMod = await import(
      pathToFileURL(path.join(PACKAGES_DIR, 'core/dist/index.mjs')).href
    );
    const themesMod = await import(
      pathToFileURL(path.join(PACKAGES_DIR, 'themes/dist/index.mjs')).href
    );
    const badgeMod = await import(
      pathToFileURL(path.join(PACKAGES_DIR, 'components/dist/badge.mjs')).href
    );
    const buttonMod = await import(
      pathToFileURL(path.join(PACKAGES_DIR, 'components/dist/button.mjs')).href
    );
    const cardMod = await import(
      pathToFileURL(path.join(PACKAGES_DIR, 'components/dist/card.mjs')).href
    );
    const inputMod = await import(
      pathToFileURL(path.join(PACKAGES_DIR, 'components/dist/input.mjs')).href
    );
    const spotlightMod = await import(
      pathToFileURL(path.join(PACKAGES_DIR, 'components/dist/spotlight-card.mjs')).href
    );
    const dataTableMod = await import(
      pathToFileURL(path.join(PACKAGES_DIR, 'components/dist/data-table.mjs')).href
    );
    const chartsMod = await import(
      pathToFileURL(path.join(PACKAGES_DIR, 'components/dist/charts.mjs')).href
    );

    const script = themesMod.getThemeInitScript({ defaultTheme: 'midnight' });
    expect(script).toContain('midnight');

    const html = renderToStaticMarkup(
      createElement(
        coreMod.TesseraProvider,
        { theme: 'midnight', density: 'comfortable' },
        createElement(
          cardMod.Card,
          null,
          createElement(
            cardMod.CardHeader,
            null,
            createElement(cardMod.CardTitle, null, 'SSR Title'),
          ),
          createElement(
            cardMod.CardContent,
            null,
            createElement(badgeMod.Badge, null, 'RSC Badge'),
            createElement(buttonMod.Button, { variant: 'solid' }, 'SSR Button'),
            createElement(inputMod.Input, { defaultValue: 'hello', 'aria-label': 'Greeting' }),
            createElement(spotlightMod.SpotlightCard, null, 'Spotlight'),
            createElement(dataTableMod.DataTable, {
              data: [{ id: '1', name: 'Alpha' }],
              columns: [{ id: 'name', header: 'Name', accessorKey: 'name' }],
            }),
            createElement(chartsMod.BarChart, {
              title: 'SSR Chart',
              data: [{ quarter: 'Q1', revenue: 120 }],
              categoryKey: 'quarter',
              series: [{ key: 'revenue', label: 'Revenue' }],
            }),
          ),
        ),
      ),
    );

    expect(html).toContain('SSR Title');
    expect(html).toContain('RSC Badge');
    expect(html).toContain('SSR Button');
    expect(html).toContain('Spotlight');
    expect(html).toContain('Alpha');
    expect(html).toContain('SSR Chart');
  });
});
