import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { detectProject, resolveAliasToRelativeDir } from '../src/index.ts';

function withTempProject(files: Record<string, string>, fn: (dir: string) => void) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tessera-detect-'));
  try {
    for (const [rel, content] of Object.entries(files)) {
      const abs = path.join(dir, rel);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, content, 'utf8');
    }
    fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

describe('@tessera-ui/project-detector', () => {
  it('detects React + Vite + TypeScript + Tailwind v4 with src/ alias', () => {
    withTempProject(
      {
        'package.json': JSON.stringify({
          name: 'vite-ts-app',
          dependencies: { react: '^19.0.1', 'react-dom': '^19.0.1' },
          devDependencies: {
            vite: '^8.0.0',
            typescript: '^7.0.0',
            tailwindcss: '^4.3.3',
            '@tailwindcss/vite': '^4.3.3',
          },
        }),
        'tsconfig.json': JSON.stringify({
          compilerOptions: { paths: { '@/*': ['./src/*'] } },
        }),
        'src/index.css': '@import "tailwindcss";\n',
        'src/main.tsx': 'export {};',
        'pnpm-lock.yaml': 'lockfileVersion: 9.0',
      },
      (dir) => {
        const info = detectProject(dir);
        expect(info.framework).toBe('react-vite');
        expect(info.language).toBe('ts');
        expect(info.stylingMode).toBe('tailwind-v4');
        expect(info.packageManager).toBe('pnpm');
        expect(info.cssEntry).toBe('src/index.css');
        expect(resolveAliasToRelativeDir(info.aliasMapping.components, info.aliasMapping)).toBe(
          'src/components/ui',
        );
      },
    );
  });

  it('detects Next.js App Router + JS + Tailwind v3 without src directory', () => {
    withTempProject(
      {
        'package.json': JSON.stringify({
          name: 'next-app-js',
          dependencies: { next: '15.2.0', react: '19.0.0' },
          devDependencies: { tailwindcss: '^3.4.17' },
        }),
        'jsconfig.json': JSON.stringify({
          compilerOptions: { paths: { '~/*': ['./*'] } },
        }),
        'app/layout.jsx': 'export default function RootLayout({ children }) { return children; }',
        'app/globals.css': '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n',
        'tailwind.config.js': 'module.exports = { content: ["./app/**/*.{js,jsx}"] };',
      },
      (dir) => {
        const info = detectProject(dir);
        expect(info.framework).toBe('nextjs-app');
        expect(info.language).toBe('js');
        expect(info.srcDir).toBe(false);
        expect(info.stylingMode).toBe('tailwind-v3');
        expect(info.cssEntry).toBe('app/globals.css');
        expect(info.aliasMapping.components).toBe('~/components/ui');
        expect(resolveAliasToRelativeDir(info.aliasMapping.components, info.aliasMapping)).toBe(
          'components/ui',
        );
      },
    );
  });

  it('detects Next.js Pages Router + CSS standalone', () => {
    withTempProject(
      {
        'package.json': JSON.stringify({
          name: 'next-pages',
          dependencies: { next: '15.2.0', react: '19.0.0' },
        }),
        'pages/_app.tsx': 'export default function App() { return null; }',
        'styles/globals.css': 'body { margin: 0; }',
      },
      (dir) => {
        const info = detectProject(dir);
        expect(info.framework).toBe('nextjs-pages');
        expect(info.language).toBe('ts');
        expect(info.stylingMode).toBe('css-standalone');
        expect(info.cssEntry).toBe('styles/globals.css');
      },
    );
  });
});
