import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { runDoctorChecks } from '../../packages/cli/src/index.ts';
import { runMigrations } from '../../packages/cli/src/migrate.ts';
import {
  executeInstallation,
  initTesseraProject,
  validateProjectInstallation,
} from '../../packages/installer/src/engine.ts';
import { wireCssEntrypoint } from '../../packages/installer/src/css-wiring.ts';
import { LocalStorageThemeAdapter } from '../../packages/themes/src/engine.ts';
import { serializeThemeToCss } from '../../packages/themes/src/engine.ts';
import { isSafeCssValue } from '../../packages/themes/src/schema.ts';
import { ALL_BUILTIN_THEMES } from '../../packages/themes/src/index.ts';
import { evaluateSafeJsx } from '../../src/docs/jsxSandbox.tsx';

const tempDirs: string[] = [];

function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

const storageKeysToClean: string[] = [];

afterEach(() => {
  vi.restoreAllMocks();
  while (storageKeysToClean.length > 0) {
    const key = storageKeysToClean.pop()!;
    window.localStorage.removeItem(key);
  }
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('Phase 11 Security Hardening & PoC Verification', () => {
  it('blocks unsafe JSX sandbox event handlers, URIs, CSS injection, prototype keys, and DoS depths', () => {
    // 1. String & expression event handlers must be blocked
    const stringHandler = evaluateSafeJsx(`<Button onClick="alert(1)">Click</Button>`);
    expect(stringHandler.ok).toBe(false);

    const exprHandler = evaluateSafeJsx(`<div onmouseover={"alert(1)"}>Hover</div>`);
    expect(exprHandler.ok).toBe(false);

    // 2. Dangerous URI schemes including HTML entity obfuscation & expression values
    const jsSchemeExpr = evaluateSafeJsx(`<Button href={"javascript:alert(1)"}>Bad</Button>`);
    expect(jsSchemeExpr.ok).toBe(false);

    const entityScheme = evaluateSafeJsx(`<a href="&#x6a;avascript:alert(1)">Bad</a>`);
    expect(entityScheme.ok).toBe(false);

    const vbScheme = evaluateSafeJsx(`<a href="vbscript:msgbox(1)">Bad</a>`);
    expect(vbScheme.ok).toBe(false);

    const svgDataScheme = evaluateSafeJsx(`<a href="data:image/svg+xml,<svg/>">Bad</a>`);
    expect(svgDataScheme.ok).toBe(false);

    // 3. Object.prototype key names and prototype pollution payloads
    const protoTag = evaluateSafeJsx(`<toString>Bad</toString>`);
    expect(protoTag.ok).toBe(false);

    const protoAttr = evaluateSafeJsx(`<div __proto__="polluted">Bad</div>`);
    expect(protoAttr.ok).toBe(false);

    const protoStyleObj = evaluateSafeJsx(
      `<Card style={{"__proto__": {"polluted": true}}}>X</Card>`,
    );
    expect(protoStyleObj.ok).toBe(false);

    const srcDocAttr = evaluateSafeJsx(`<div srcDoc="<script>alert(1)</script>">X</div>`);
    expect(srcDocAttr.ok).toBe(false);

    // 4. CSS expression/url injection in style object
    const cssUrl = evaluateSafeJsx(
      `<div style={{"backgroundImage": "url(https://evil.example/a.png)"}}>X</div>`,
    );
    expect(cssUrl.ok).toBe(false);

    const cssExpr = evaluateSafeJsx(`<div style={{"width": "expression(alert(1))"}}>X</div>`);
    expect(cssExpr.ok).toBe(false);

    // 5. Parser DoS bounds (excessive nesting & source size)
    const deepSource = `${'<div>'.repeat(40)}ok${'</div>'.repeat(40)}`;
    const deepRes = evaluateSafeJsx(deepSource);
    expect(deepRes.ok).toBe(false);

    const hugeSource = `<div>${'a'.repeat(21_000)}</div>`;
    const hugeRes = evaluateSafeJsx(hugeSource);
    expect(hugeRes.ok).toBe(false);

    // 6. Benign interactive JSX continues to render cleanly
    const valid = evaluateSafeJsx(
      `<Card style={{"padding": "12px"}}><Button variant="solid">Safe Render</Button></Card>`,
    );
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      const { getByRole } = render(valid.element as ReactElement);
      expect(getByRole('button', { name: 'Safe Render' })).toBeInTheDocument();
    }
  });

  it('rejects symlink escapes and path traversal in CLI, installer, and CSS wiring', () => {
    const outsideDir = makeTempDir('tessera-outside-');
    const outsideTarget = path.join(outsideDir, 'secret.txt');
    fs.writeFileSync(outsideTarget, 'SECRET_DATA', 'utf8');

    const projectDir = makeTempDir('tessera-proj-');
    fs.writeFileSync(
      path.join(projectDir, 'package.json'),
      JSON.stringify({ name: 'tmp-app', private: true }, null, 2),
      'utf8',
    );
    initTesseraProject(projectDir, { force: true });

    // Symlink escape on CSS entry
    const srcDir = path.join(projectDir, 'src');
    fs.mkdirSync(srcDir, { recursive: true });
    fs.symlinkSync(outsideTarget, path.join(srcDir, 'evil.css'));

    expect(() =>
      wireCssEntrypoint(projectDir, 'src/evil.css', 'tailwind-v4', ['styles/tessera-tokens.css']),
    ).toThrow(/escape|symlink/i);
    expect(fs.readFileSync(outsideTarget, 'utf8')).toBe('SECRET_DATA');

    // Symlink escape on tessera.config.json during validate & doctor
    fs.unlinkSync(path.join(projectDir, 'tessera.config.json'));
    fs.symlinkSync(outsideTarget, path.join(projectDir, 'tessera.config.json'));

    const validation = validateProjectInstallation(projectDir);
    expect(validation.ok).toBe(false);
    expect(validation.issues.some((i) => i.code === 'UNSAFE_FILE_CONFINEMENT')).toBe(true);

    const doctor = runDoctorChecks(projectDir);
    expect(doctor.ok).toBe(false);

    // Installer refuses symlinked config write
    expect(() => executeInstallation(projectDir, ['button'])).toThrow(/escape|symlink/i);

    // Migration skips symlinked files rather than modifying outside targets
    const migrateDir = makeTempDir('tessera-migrate-');
    fs.mkdirSync(path.join(migrateDir, 'src'), { recursive: true });
    fs.symlinkSync(outsideTarget, path.join(migrateDir, 'src', 'escaped.tsx'));
    runMigrations(migrateDir, { apply: true });
    expect(fs.readFileSync(outsideTarget, 'utf8')).toBe('SECRET_DATA');
  });

  it('prevents theme CSS breakout and strips prototype-polluting keys from LocalStorageThemeAdapter', () => {
    expect(isSafeCssValue('oklch(0.6 0.2 250)')).toBe(true);
    expect(isSafeCssValue('red; } body { background: url(https://evil.example) }')).toBe(false);
    expect(isSafeCssValue('expression(alert(1))')).toBe(false);
    expect(isSafeCssValue('vbscript:msgbox(1)')).toBe(false);
    expect(isSafeCssValue('-moz-binding:url(x)')).toBe(false);

    const baseTheme = structuredClone(ALL_BUILTIN_THEMES['modern-light']!);
    const validCustomTheme = {
      ...structuredClone(baseTheme),
      id: 'custom-safe-brand',
      label: 'Custom Safe Brand',
    };
    const unsafeCustomTheme = {
      ...structuredClone(baseTheme),
      id: 'bad-custom-theme',
      lightOverrides: { 'accent-solid': 'expression(alert(1))' },
    };

    baseTheme.id = 'evil" } body { color: red } .x[data-theme="';
    expect(() => serializeThemeToCss(baseTheme)).toThrow(/Unsafe theme selector ID/i);

    const storageKey = 'tessera-theme-studio.security-test';
    storageKeysToClean.push(storageKey);

    // Construct raw JSON with literal "__proto__", "constructor", and "prototype" keys
    // (JS object literal `{ __proto__: ... }` would otherwise mutate prototype and omit the key).
    const baseJson = JSON.stringify({
      activeThemeId: '../bad',
      colorScheme: 'dark',
      favorites: ['editorial', 'modern-dark', 42, { bad: true }],
      customThemes: [validCustomTheme, unsafeCustomTheme],
      versionsByThemeId: {
        'safe-brand': [
          {
            version: 1,
            timestamp: '2026-01-01T00:00:00.000Z',
            label: 'Saved snapshot',
            definition: validCustomTheme,
          },
        ],
      },
    });
    const maliciousJson =
      `{"__proto__":{"polluted":true},"constructor":{"polluted":true},` +
      baseJson
        .slice(1)
        .replace(
          '"versionsByThemeId":{',
          `"versionsByThemeId":{"__proto__":[{"version":1,"timestamp":"now","label":"x"}],"constructor":[{"version":1}],"prototype":[{"version":1}],`,
        );

    window.localStorage.setItem(storageKey, maliciousJson);

    const getItemSpy = vi.spyOn(Storage.prototype, 'getItem');
    const jsonParseSpy = vi.spyOn(JSON, 'parse');

    const adapter = new LocalStorageThemeAdapter(storageKey);
    const loaded = adapter.load();

    // Prove the malicious payload was genuinely retrieved from storage and parsed (not silent default fallback)
    expect(getItemSpy).toHaveBeenCalledWith(storageKey);
    expect(getItemSpy).toHaveReturnedWith(maliciousJson);
    expect(jsonParseSpy).toHaveBeenCalledWith(maliciousJson);

    // Unsafe activeThemeId rejected; prototype-polluting keys stripped; Object.prototype unaffected
    expect(loaded.activeThemeId).toBe('modern-light');
    expect(Object.hasOwn(loaded.versionsByThemeId, '__proto__')).toBe(false);
    expect(Object.hasOwn(loaded.versionsByThemeId, 'constructor')).toBe(false);
    expect(Object.hasOwn(loaded.versionsByThemeId, 'prototype')).toBe(false);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();

    // Legitimate non-default state & valid entries survive sanitization (fails if default state was returned silently)
    expect(loaded.colorScheme).toBe('dark');
    expect(loaded.favorites).toEqual(['editorial', 'modern-dark']);
    expect(loaded.customThemes).toHaveLength(1);
    expect(loaded.customThemes[0]?.id).toBe('custom-safe-brand');
    expect(Object.hasOwn(loaded.versionsByThemeId, 'safe-brand')).toBe(true);
    expect(loaded.versionsByThemeId['safe-brand']?.[0]?.label).toBe('Saved snapshot');

    // Valid persisted activeThemeId also survives when safe
    const validKey = 'tessera-theme-studio.security-valid-test';
    storageKeysToClean.push(validKey);
    window.localStorage.setItem(
      validKey,
      JSON.stringify({ activeThemeId: 'editorial', colorScheme: 'dark' }),
    );
    const validLoaded = new LocalStorageThemeAdapter(validKey).load();
    expect(validLoaded.activeThemeId).toBe('editorial');
    expect(validLoaded.colorScheme).toBe('dark');

    // Malformed JSON falls back safely without throwing or corrupting state
    const malformedKey = 'tessera-theme-studio.security-malformed-test';
    storageKeysToClean.push(malformedKey);
    window.localStorage.setItem(malformedKey, '{not-valid-json');
    const malformedLoaded = new LocalStorageThemeAdapter(malformedKey).load();
    expect(getItemSpy).toHaveBeenCalledWith(malformedKey);
    expect(malformedLoaded.activeThemeId).toBe('modern-light');
    expect(malformedLoaded.colorScheme).toBe('light');
    expect(malformedLoaded.customThemes).toEqual([]);
    expect(malformedLoaded.versionsByThemeId).toEqual({});
  });

  it('ships security headers, health readiness artifact, and strict production CSP', () => {
    const rootDir = path.resolve(__dirname, '../..');
    const headersFile = fs.readFileSync(path.join(rootDir, 'public', '_headers'), 'utf8');
    expect(headersFile).toContain("Content-Security-Policy: default-src 'self'; script-src 'self'");
    expect(headersFile).toContain('X-Content-Type-Options: nosniff');
    expect(headersFile).toContain('Referrer-Policy: strict-origin-when-cross-origin');

    const healthJson = JSON.parse(
      fs.readFileSync(path.join(rootDir, 'public', 'health.json'), 'utf8'),
    ) as { status: string };
    expect(healthJson.status).toBe('ok');

    const builtHtmlPath = path.join(rootDir, 'dist', 'index.html');
    if (fs.existsSync(builtHtmlPath)) {
      const html = fs.readFileSync(builtHtmlPath, 'utf8');
      expect(html).toContain('Content-Security-Policy');
      expect(html).not.toContain('unsafe-eval');
    }
  });
});
