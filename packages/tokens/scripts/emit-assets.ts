import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DARK_SEMANTIC_TOKENS,
  LIGHT_SEMANTIC_TOKENS,
  generateCssVariables,
  generateDtcgJson,
  generateTailwindThemeCss,
  validateContrastPairs,
} from '../src/tokens.ts';

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(pkgRoot, 'dist');
fs.mkdirSync(distDir, { recursive: true });

for (const [mode, tokens] of [
  ['light', LIGHT_SEMANTIC_TOKENS],
  ['dark', DARK_SEMANTIC_TOKENS],
] as const) {
  const results = validateContrastPairs(tokens);
  const failures = results.filter((r) => !r.passes);
  if (failures.length > 0) {
    throw new Error(`[tokens] WCAG AA contrast failures in ${mode}: ${JSON.stringify(failures)}`);
  }
}

fs.writeFileSync(path.join(distDir, 'tokens.css'), `${generateCssVariables()}\n`, 'utf8');
fs.writeFileSync(path.join(distDir, 'tailwind-v4.css'), `${generateTailwindThemeCss()}\n`, 'utf8');
fs.writeFileSync(
  path.join(distDir, 'dtcg.json'),
  `${JSON.stringify(generateDtcgJson(), null, 2)}\n`,
  'utf8',
);
