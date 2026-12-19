// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  executeInstallation,
  initTesseraProject,
  planInstallation,
  updateInstalledItems,
  validateProjectInstallation,
} from '../src/index.ts';

function createTempApp(files: Record<string, string>): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tessera-inst-'));
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(dir, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
  }
  return dir;
}

describe('@tessera-ui/installer', () => {
  it('supports dry-run preview without mutating target filesystem', () => {
    const dir = createTempApp({
      'package.json': JSON.stringify({
        name: 'dry-run-app',
        dependencies: { react: '^19.0.1', 'react-dom': '^19.0.1' },
        devDependencies: { vite: '^8.0.0', typescript: '^7.0.0', tailwindcss: '^4.3.3' },
      }),
      'src/index.css': '@import "tailwindcss";\n',
    });

    try {
      const report = executeInstallation(dir, ['button'], {
        dryRun: true,
        skipNpmInstall: true,
      });
      expect(report.ok).toBe(true);
      expect(report.dryRun).toBe(true);
      expect(
        report.plan.fileActions.some((a) => a.destinationPath === 'src/components/ui/button.tsx'),
      ).toBe(true);
      expect(fs.existsSync(path.join(dir, 'src/components/ui/button.tsx'))).toBe(false);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('installs components, wires CSS, writes lockfile, validates integrity, and updates cleanly', () => {
    const dir = createTempApp({
      'package.json': JSON.stringify({
        name: 'vite-ts-install',
        dependencies: { react: '^19.0.1', 'react-dom': '^19.0.1' },
        devDependencies: { vite: '^8.0.0', typescript: '^7.0.0', tailwindcss: '^4.3.3' },
      }),
      'tsconfig.json': JSON.stringify({ compilerOptions: { paths: { '@/*': ['./src/*'] } } }),
      'src/index.css': '@import "tailwindcss";\n',
    });

    try {
      const init = initTesseraProject(dir, { theme: 'modern-light' });
      expect(init.created).toBe(true);

      const res = executeInstallation(dir, ['button@0.9.0', 'input', 'theme-midnight'], {
        skipNpmInstall: true,
      });
      expect(res.ok).toBe(true);
      expect(res.plan.warnings.some((w) => w.includes('Deprecated'))).toBe(true);
      expect(fs.existsSync(path.join(dir, 'src/components/ui/button.tsx'))).toBe(true);
      expect(fs.existsSync(path.join(dir, 'src/components/ui/input.tsx'))).toBe(true);
      expect(fs.existsSync(path.join(dir, 'src/styles/themes/midnight.css'))).toBe(true);

      const cssContent = fs.readFileSync(path.join(dir, 'src/index.css'), 'utf8');
      expect(cssContent).toContain('tessera-tokens.css');
      expect(cssContent).toContain('themes/midnight.css');

      const validation = validateProjectInstallation(dir);
      expect(validation.ok).toBe(true);
      expect(validation.checkedItems).toBeGreaterThan(0);

      // Update pinned 0.9.0 -> 1.0.0
      const updated = updateInstalledItems(dir, ['button'], { skipNpmInstall: true });
      expect(updated.ok).toBe(true);
      expect(updated.plan.resolvedItems.find((i) => i.id === 'button')?.version).toBe('1.0.0');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('transpiles TypeScript components to valid JSX/ESM for JavaScript projects', () => {
    const dir = createTempApp({
      'package.json': JSON.stringify({
        name: 'vite-js-install',
        dependencies: { react: '^19.0.1', 'react-dom': '^19.0.1' },
        devDependencies: { vite: '^8.0.0' },
      }),
      'src/index.css': 'body { margin: 0; }\n',
    });

    try {
      initTesseraProject(dir);
      const res = executeInstallation(dir, ['button'], { skipNpmInstall: true });
      expect(res.ok).toBe(true);
      const btnJsx = fs.readFileSync(path.join(dir, 'src/components/ui/button.jsx'), 'utf8');
      expect(btnJsx).not.toContain('interface ButtonProps');
      expect(btnJsx).toMatch(/function Button|export \{[^}]*Button/);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('detects conflicts on abort and rolls back partial writes cleanly on failure', () => {
    const dir = createTempApp({
      'package.json': JSON.stringify({
        name: 'rollback-test',
        dependencies: { react: '^19.0.1' },
        devDependencies: { typescript: '^7.0.0' },
      }),
      'tsconfig.json': JSON.stringify({ compilerOptions: { paths: { '@/*': ['./src/*'] } } }),
      'src/index.css': 'body {}\n',
      'src/components/ui/button.tsx': '// custom hand-authored button\n',
    });

    try {
      initTesseraProject(dir);
      expect(() => planInstallation(dir, ['button'], { conflictStrategy: 'abort' })).toThrow(
        /File conflict/,
      );

      // Simulate mid-transaction failure right after source files & CSS are written
      const res = executeInstallation(dir, ['badge'], {
        conflictStrategy: 'overwrite',
        skipNpmInstall: true,
        onBeforeCommit: () => {
          expect(fs.existsSync(path.join(dir, 'src/components/ui/badge.tsx'))).toBe(true);
          expect(fs.existsSync(path.join(dir, 'src/lib/utils.ts'))).toBe(true);
          throw new Error('Simulated post-write failure');
        },
      });
      expect(res.ok).toBe(false);
      expect(res.rolledBack).toBe(true);
      expect(res.error).toContain('Simulated post-write failure');
      expect(fs.existsSync(path.join(dir, 'src/components/ui/badge.tsx'))).toBe(false);
      expect(fs.existsSync(path.join(dir, 'src/lib/utils.ts'))).toBe(false);
      expect(fs.readFileSync(path.join(dir, 'src/index.css'), 'utf8')).toBe('body {}\n');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
