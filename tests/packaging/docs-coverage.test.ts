import fs from 'node:fs';
import path from 'node:path';
import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import apiReferenceRaw from '../../src/generated/api-reference.json';
import docsCoverageRaw from '../../src/generated/docs-coverage.json';
import registryDocsRaw from '../../src/generated/registry-docs.json';
import { evaluateSafeJsx } from '../../src/docs/jsxSandbox.tsx';

const ROOT_DIR = path.resolve(__dirname, '../..');

describe('Phase 10 Documentation AST & Registry Coverage Verification', () => {
  it('indexes all 113 real registry entries matching registry/index.json without fabrication', () => {
    const rawIndex = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, 'registry', 'index.json'), 'utf8'),
    ) as { itemCount: number; items: Array<{ id: string }> };

    expect(registryDocsRaw).toHaveLength(rawIndex.itemCount);
    const indexIds = new Set(rawIndex.items.map((i) => i.id));
    for (const doc of registryDocsRaw) {
      expect(indexIds.has(doc.id)).toBe(true);
      expect(doc.installCommands.cli.npm).toBe(`npx tessera-ui add ${doc.id}`);
    }
  });

  it('indexes all 15 workspace packages with AST-extracted symbols and props', () => {
    const pkgDirs = fs
      .readdirSync(path.join(ROOT_DIR, 'packages'), { withFileTypes: true })
      .filter((d) => d.isDirectory());

    expect(apiReferenceRaw).toHaveLength(pkgDirs.length);
    expect(docsCoverageRaw.totalPackages).toBe(15);
    expect(docsCoverageRaw.totalApiSymbols).toBeGreaterThan(800);
    expect(docsCoverageRaw.totalPropsExtracted).toBeGreaterThan(1500);

    const compPkg = apiReferenceRaw.find((p) => p.name === '@tessera-ui/components');
    expect(compPkg).toBeDefined();
    const buttonSym = compPkg?.symbols.find((s) => s.name === 'Button');
    expect(buttonSym?.props.some((p) => p.name === 'variant')).toBe(true);
  });

  it('safely parses and renders allowlisted Tessera JSX while blocking unsafe constructs', () => {
    const valid = evaluateSafeJsx(
      `<Card><CardHeader><CardTitle>Live Sandbox</CardTitle></CardHeader><CardContent><Button variant="outline">Save</Button></CardContent></Card>`,
    );
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      const { getByRole, getByText } = render(valid.element as ReactElement);
      expect(getByText('Live Sandbox')).toBeInTheDocument();
      expect(getByRole('button', { name: 'Save' })).toBeInTheDocument();
    }

    const blockedTag = evaluateSafeJsx(`<script>alert(1)</script>`);
    expect(blockedTag.ok).toBe(false);

    const blockedProp = evaluateSafeJsx(`<div dangerouslySetInnerHTML={{"__html":"x"}}></div>`);
    expect(blockedProp.ok).toBe(false);

    const blockedHref = evaluateSafeJsx(`<div href="javascript:alert(1)">bad</div>`);
    expect(blockedHref.ok).toBe(false);
  });
});
