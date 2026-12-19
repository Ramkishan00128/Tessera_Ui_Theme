import fs from 'node:fs';
import path from 'node:path';
import { assertSafeFileConfinement, type StylingMode } from '@tessera-ui/registry-schema';

export interface CssWireResult {
  cssEntry: string;
  updated: boolean;
  addedImports: string[];
  previousContent: string | null;
}

export function buildRelativeCssImportPath(cssEntryRel: string, targetCssRel: string): string {
  const fromDir = path.posix.dirname(cssEntryRel);
  let rel = path.posix.relative(fromDir, targetCssRel);
  if (!rel.startsWith('.')) {
    rel = `./${rel}`;
  }
  return rel;
}

export function wireCssEntrypoint(
  rootDir: string,
  cssEntryRel: string,
  stylingMode: StylingMode,
  cssFilesRel: string[],
  dryRun = false,
): CssWireResult {
  if (cssFilesRel.length === 0) {
    return { cssEntry: cssEntryRel, updated: false, addedImports: [], previousContent: null };
  }

  const absEntry = assertSafeFileConfinement(rootDir, cssEntryRel);
  const exists = fs.existsSync(absEntry);
  const previousContent = exists ? fs.readFileSync(absEntry, 'utf8') : null;
  let current =
    previousContent ??
    (stylingMode === 'tailwind-v4'
      ? '@import "tailwindcss";\n'
      : stylingMode === 'tailwind-v3'
        ? '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n'
        : '');

  const importStatements: string[] = [];
  const addedImports: string[] = [];

  for (const cssRel of cssFilesRel) {
    const relImport = buildRelativeCssImportPath(cssEntryRel, cssRel);
    const stmt = `@import "${relImport}";`;
    if (!current.includes(relImport)) {
      importStatements.push(stmt);
      addedImports.push(relImport);
    }
  }

  if (addedImports.length === 0 && exists) {
    return { cssEntry: cssEntryRel, updated: false, addedImports: [], previousContent };
  }

  if (importStatements.length > 0) {
    const block = importStatements.join('\n');
    const tw4Match = /^(@import\s+["']tailwindcss["'];?\s*)$/m.exec(current);
    if (tw4Match && tw4Match[1]) {
      current = current.replace(tw4Match[0], `${tw4Match[1].trimEnd()}\n${block}\n`);
    } else if (/^@tailwind\s+/m.test(current)) {
      // CSS spec requires @import rules before @tailwind directives
      current = `${block}\n${current}`;
    } else {
      current = `${block}\n${current}`;
    }
  }

  if (!dryRun) {
    fs.mkdirSync(path.dirname(absEntry), { recursive: true });
    fs.writeFileSync(absEntry, current, 'utf8');
  }

  return {
    cssEntry: cssEntryRel,
    updated: true,
    addedImports,
    previousContent,
  };
}
