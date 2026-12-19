import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  RegistryItemManifestSchema,
  RegistrySecurityError,
  TesseraConfigV2Schema,
  assertSafeFileConfinement,
  assertSafePackageName,
  assertSafeRelativePath,
  assertTrustedRegistryUrl,
  computeManifestChecksum,
  createFileManifest,
  migrateV1ConfigToV2,
  migrateV1ItemToV2,
  scanSourceForUnsafePatterns,
  verifySha256,
} from '../src/index.ts';

describe('@tessera-ui/registry-schema', () => {
  it('validates v2 component manifests and verifies SHA-256 file checksums', () => {
    const file = createFileManifest(
      'components/button.tsx',
      'ui/button.tsx',
      'export const Button = () => null;',
    );
    expect(verifySha256(file.content, file.sha256)).toBe(true);
    expect(verifySha256('tampered', file.sha256)).toBe(false);

    const base = {
      schemaVersion: '2.0.0' as const,
      id: 'button',
      name: 'Button',
      description: 'Tactile button control',
      category: 'core' as const,
      type: 'ui-component' as const,
      version: '1.0.0',
      channel: 'stable' as const,
      files: [file],
      dependencies: ['utils'],
      externalDependencies: { 'lucide-react': '^0.546.0' },
    };
    const parsed = RegistryItemManifestSchema.parse({
      ...base,
      checksum: computeManifestChecksum(RegistryItemManifestSchema.parse(base)),
    });
    expect(parsed.id).toBe('button');
    expect(parsed.files[0]?.executable).toBe(false);
  });

  it('blocks path traversal, unsafe package names, untrusted remote URLs, and unsafe source patterns', () => {
    expect(() => assertSafeRelativePath('../../etc/passwd')).toThrow(RegistrySecurityError);
    expect(() => assertSafeRelativePath('/etc/passwd')).toThrow(RegistrySecurityError);
    expect(() => assertSafeRelativePath('src\\bad.tsx')).toThrow(RegistrySecurityError);

    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'tessera-confine-'));
    try {
      expect(() => assertSafeFileConfinement(tmpRoot, '../escape.ts')).toThrow(
        RegistrySecurityError,
      );
      const ok = assertSafeFileConfinement(tmpRoot, 'src/components/ui/button.tsx');
      expect(ok.startsWith(path.resolve(tmpRoot) + path.sep)).toBe(true);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }

    expect(() => assertSafePackageName('react; rm -rf /')).toThrow(RegistrySecurityError);
    expect(assertSafePackageName('@tessera-ui/components')).toBe('@tessera-ui/components');

    expect(() => assertTrustedRegistryUrl('http://tessera-ui.dev/registry')).toThrow(
      RegistrySecurityError,
    );
    expect(() => assertTrustedRegistryUrl('https://evil.example.com/r')).toThrow(
      RegistrySecurityError,
    );
    expect(assertTrustedRegistryUrl('https://tessera-ui.dev/registry').kind).toBe('remote');

    const unsafe = scanSourceForUnsafePatterns(
      `import cp from 'node:child_process'; eval('1')`,
      'bad.ts',
    );
    expect(unsafe.length).toBe(2);
  });

  it('migrates v1 registry items and v1 tessera.json configs to v2 cleanly', () => {
    const v2Item = migrateV1ItemToV2({
      name: 'button',
      version: '1.0.0',
      category: 'actions',
      status: 'stable',
      files: [
        createFileManifest('Button.tsx', 'ui/Button.tsx', 'export const Button = () => null;'),
      ],
    });
    expect(v2Item.category).toBe('core');
    expect(v2Item.channel).toBe('stable');

    const v2Cfg = migrateV1ConfigToV2({
      distributionMode: 'copy-source',
      theme: 'midnight',
      aliases: { components: '@/ui' },
    });
    expect(TesseraConfigV2Schema.parse(v2Cfg).aliases.components).toBe('@/ui');
    expect(v2Cfg.theme).toBe('midnight');
  });
});
