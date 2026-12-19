import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_BUILTIN_THEMES, serializeAllThemesCss, serializeThemeToCss } from '../src/index.ts';

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(pkgRoot, 'dist');
fs.mkdirSync(distDir, { recursive: true });

fs.writeFileSync(path.join(distDir, 'all.css'), serializeAllThemesCss(), 'utf8');

for (const preset of Object.values(ALL_BUILTIN_THEMES)) {
  fs.writeFileSync(
    path.join(distDir, `${preset.id}.css`),
    `${serializeThemeToCss(preset)}\n`,
    'utf8',
  );
}
