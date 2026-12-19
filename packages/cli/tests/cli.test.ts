// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  TesseraConfigSchema,
  createLockEntry,
  detectPackageManager,
  getInstallCommand,
  runCli,
  runDoctorChecks,
  transformComponentSource,
  verifyLockIntegrity,
} from '../src/index.ts';

describe('@tessera-ui/cli', () => {
  it('detects package managers and formats install commands', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tessera-pm-'));
    fs.writeFileSync(path.join(dir, 'pnpm-lock.yaml'), 'lockfileVersion: 9.0');
    expect(detectPackageManager(dir)).toBe('pnpm');
    expect(getInstallCommand('pnpm', ['@tessera-ui/components'])).toBe(
      'pnpm add @tessera-ui/components',
    );
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('transforms imports and strips motion attributes based on tessera.json', () => {
    const cfg = TesseraConfigSchema.parse({
      distributionMode: 'copy-source',
      motionMode: 'none',
      aliases: {
        components: '@/ui',
        primitives: '@/ui/primitives',
        utils: '@/lib/utils',
      },
    });

    const input = `import { Slot } from '@tessera-ui/primitives';\n<button data-motion-preset="tactilePress">Ok</button>`;
    const output = transformComponentSource(input, cfg);
    expect(output).toContain("from '@/ui/primitives'");
    expect(output).not.toContain('data-motion-preset');
  });

  it('tracks file integrity via SHA-256 lock entries', () => {
    const entry = createLockEntry('0.1.0', [{ target: 'ui/Button.tsx', content: 'v1' }]);
    expect(
      verifyLockIntegrity(entry, [{ target: 'ui/Button.tsx', content: 'v1' }])[0]?.status,
    ).toBe('clean');
    expect(
      verifyLockIntegrity(entry, [{ target: 'ui/Button.tsx', content: 'edited' }])[0]?.status,
    ).toBe('modified');
  });

  it('reports missing tessera.json in runDoctorChecks', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tessera-doc-'));
    const report = runDoctorChecks(dir);
    expect(report.ok).toBe(false);
    expect(report.issues[0]).toContain('Missing tessera.json');
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('runs Commander.js init, search, info, list, inspect, add, validate, doctor, and update end-to-end', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tessera-e2e-cli-'));
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({
        name: 'cli-e2e',
        dependencies: { react: '^19.0.1', 'react-dom': '^19.0.1' },
        devDependencies: { vite: '^8.0.0', typescript: '^7.0.0', tailwindcss: '^4.3.3' },
      }),
    );
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src/index.css'), '@import "tailwindcss";\n');

    try {
      const out: string[] = [];
      const err: string[] = [];
      const io = {
        stdout: (l: string) => out.push(l),
        stderr: (l: string) => err.push(l),
        setExitCode: () => {},
      };

      expect(await runCli(['node', 'tessera-ui', '--cwd', dir, 'init', '--yes'], io)).toBe(0);
      expect(fs.existsSync(path.join(dir, 'tessera.config.json'))).toBe(true);

      out.length = 0;
      expect(await runCli(['node', 'tessera-ui', 'search', 'button'], io)).toBe(0);
      expect(out.join('\n')).toContain('button');

      out.length = 0;
      expect(await runCli(['node', 'tessera-ui', 'info', 'button@1.0.0'], io)).toBe(0);
      expect(out.join('\n')).toContain('Button (button@1.0.0)');

      out.length = 0;
      expect(await runCli(['node', 'tessera-ui', 'list', '--category', 'themes'], io)).toBe(0);
      expect(out.join('\n')).toContain('theme-midnight');

      out.length = 0;
      expect(await runCli(['node', 'tessera-ui', 'inspect', 'dialog'], io)).toBe(0);
      expect(out.join('\n')).toContain('dialog@1.0.0');

      out.length = 0;
      expect(
        await runCli(
          [
            'node',
            'tessera-ui',
            '--cwd',
            dir,
            '--yes',
            '--skip-install',
            'add',
            'button@0.9.0',
            'spotlight-card',
            'theme-aurora',
          ],
          io,
        ),
      ).toBe(0);
      expect(fs.existsSync(path.join(dir, 'src/components/ui/button.tsx'))).toBe(true);
      expect(fs.existsSync(path.join(dir, 'src/components/ui/spotlight-card.tsx'))).toBe(true);
      expect(fs.existsSync(path.join(dir, 'src/styles/themes/aurora.css'))).toBe(true);

      expect(await runCli(['node', 'tessera-ui', '--cwd', dir, 'validate'], io)).toBe(0);
      expect(await runCli(['node', 'tessera-ui', '--cwd', dir, 'doctor'], io)).toBe(0);
      expect(
        await runCli(
          ['node', 'tessera-ui', '--cwd', dir, '--skip-install', 'update', 'button'],
          io,
        ),
      ).toBe(0);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('runs migrate in safe dry-run mode by default and applies v1->v2 and RHF codemods with --apply', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tessera-migrate-'));
    try {
      fs.writeFileSync(
        path.join(dir, 'package.json'),
        JSON.stringify({ name: 'legacy-app', dependencies: { react: '^18.3.1' } }),
      );
      fs.writeFileSync(
        path.join(dir, 'tessera.json'),
        JSON.stringify({
          distributionMode: 'npm-hybrid',
          stylingMode: 'tailwind-v4',
          motionMode: 'css-only',
          theme: 'architect',
          aliases: { components: '@/ui', primitives: '@/ui/primitives', utils: '@/lib/utils' },
        }),
      );
      fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
      fs.writeFileSync(
        path.join(dir, 'src/SignupForm.tsx'),
        `import { Button, RhfFormField } from '@tessera-ui/components';\nexport function SignupForm() { return <Button>Go</Button>; }\n`,
      );

      const out: string[] = [];
      const err: string[] = [];
      const io = {
        stdout: (l: string) => out.push(l),
        stderr: (l: string) => err.push(l),
        setExitCode: () => {},
      };

      expect(await runCli(['node', 'tessera-ui', '--cwd', dir, 'migrate', '--list'], io)).toBe(0);
      expect(out.join('\n')).toContain('v1-config-to-v2');

      // Default migrate MUST NOT modify disk (dry-run)
      out.length = 0;
      expect(await runCli(['node', 'tessera-ui', '--cwd', dir, 'migrate'], io)).toBe(0);
      expect(fs.existsSync(path.join(dir, 'tessera.config.json'))).toBe(false);
      expect(fs.readFileSync(path.join(dir, 'src/SignupForm.tsx'), 'utf8')).toContain(
        `import { Button, RhfFormField } from '@tessera-ui/components'`,
      );
      expect(out.join('\n')).toContain('react ^19.0.0');

      // Explicit --apply updates files cleanly
      out.length = 0;
      expect(await runCli(['node', 'tessera-ui', '--cwd', dir, 'migrate', '--apply'], io)).toBe(0);
      expect(fs.existsSync(path.join(dir, 'tessera.config.json'))).toBe(true);
      const updatedForm = fs.readFileSync(path.join(dir, 'src/SignupForm.tsx'), 'utf8');
      expect(updatedForm).toContain(`import { Button } from '@tessera-ui/components';`);
      expect(updatedForm).toContain(`import { RhfFormField } from '@tessera-ui/components/rhf';`);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
