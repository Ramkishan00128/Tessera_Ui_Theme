/* global console, process */
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import zlib from 'node:zlib';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  ALL_BUILTIN_THEMES,
  getThemeInlineStyleVars,
  resolveSemanticTokens,
} from '../packages/themes/dist/index.mjs';
import { DataTable, Button } from '../packages/components/dist/index.mjs';

const ROOT = process.cwd();

function gzipLen(buf) {
  return zlib.gzipSync(buf, { level: 9 }).length;
}

function measureDirAssets(dir) {
  const fullDir = path.join(ROOT, dir);
  if (!fs.existsSync(fullDir)) return [];
  return fs
    .readdirSync(fullDir)
    .sort()
    .map((file) => {
      const p = path.join(fullDir, file);
      if (fs.statSync(p).isDirectory()) return null;
      const buf = fs.readFileSync(p);
      return {
        file,
        rawBytes: buf.length,
        gzipBytes: gzipLen(buf),
      };
    })
    .filter(Boolean);
}

function main() {
  // 1. Docs portal production chunk breakdown
  const distAssets = measureDirAssets('dist/assets');
  const distHtml = fs.existsSync(path.join(ROOT, 'dist/index.html'))
    ? fs.readFileSync(path.join(ROOT, 'dist/index.html'), 'utf8')
    : '';
  const initialPreloads = [...distHtml.matchAll(/assets\/([^"']+\.js)/g)].map((m) => m[1]);
  const initialJsAssets = distAssets.filter((a) => initialPreloads.includes(a.file));
  const initialCssAssets = distAssets.filter((a) => a.file.endsWith('.css'));

  const initialJsRaw = initialJsAssets.reduce((s, a) => s + a.rawBytes, 0);
  const initialJsGzip = initialJsAssets.reduce((s, a) => s + a.gzipBytes, 0);
  const allJsRaw = distAssets
    .filter((a) => a.file.endsWith('.js'))
    .reduce((s, a) => s + a.rawBytes, 0);
  const allJsGzip = distAssets
    .filter((a) => a.file.endsWith('.js'))
    .reduce((s, a) => s + a.gzipBytes, 0);

  // 2. Package entry sizes
  const packageSizes = fs
    .readdirSync(path.join(ROOT, 'packages'))
    .sort()
    .map((dir) => {
      const mjs = path.join(ROOT, 'packages', dir, 'dist/index.mjs');
      if (!fs.existsSync(mjs)) return null;
      const buf = fs.readFileSync(mjs);
      return { pkg: dir, rawBytes: buf.length, gzipBytes: gzipLen(buf) };
    })
    .filter(Boolean);

  // 3. Registry & API JSON parse latency
  const regPath = path.join(ROOT, 'src/generated/registry-docs.json');
  const apiPath = path.join(ROOT, 'src/generated/api-reference.json');
  const tReg0 = performance.now();
  const registryDocs = JSON.parse(fs.readFileSync(regPath, 'utf8'));
  const regLoadMs = performance.now() - tReg0;

  const tApi0 = performance.now();
  const apiDocs = JSON.parse(fs.readFileSync(apiPath, 'utf8'));
  const apiLoadMs = performance.now() - tApi0;

  // 4. Search latency over 113 registry entries + 1,083 API symbols
  const searchQueries = [
    'button',
    'accordion',
    'data-table',
    'useId',
    'contrast',
    'motion',
    'dialog',
    'tab',
  ];
  const searchTimings = [];
  for (let i = 0; i < 200; i++) {
    const q = searchQueries[i % searchQueries.length];
    const t0 = performance.now();
    const matched = [];
    for (const item of registryDocs) {
      if (
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      ) {
        matched.push(item.id);
      }
    }
    for (const pkg of apiDocs) {
      for (const sym of pkg.symbols) {
        if (sym.name.toLowerCase().includes(q)) {
          matched.push(sym.name);
        }
      }
    }
    searchTimings.push(performance.now() - t0);
  }
  searchTimings.sort((a, b) => a - b);

  // 5. Theme switching calculation latency across all 14 built-in themes (light + dark)
  const themeIds = Object.keys(ALL_BUILTIN_THEMES);
  const themeTimings = [];
  for (let i = 0; i < 200; i++) {
    const id = themeIds[i % themeIds.length];
    const scheme = i % 2 === 0 ? 'light' : 'dark';
    const t0 = performance.now();
    const tokens = resolveSemanticTokens(id, scheme);
    getThemeInlineStyleVars(ALL_BUILTIN_THEMES[id], scheme);
    if (!tokens['bg-canvas']) throw new Error('Missing canvas token');
    themeTimings.push(performance.now() - t0);
  }
  themeTimings.sort((a, b) => a - b);

  // 6. Heavy 500-row DataTable + 500-Button stress render benchmark (Node SSR)
  const rows = Array.from({ length: 500 }, (_, i) => ({
    id: `row-${i}`,
    name: `Component ${i}`,
    category: i % 2 === 0 ? 'core' : 'forms',
    downloads: i * 137,
  }));
  const columns = [
    { id: 'name', header: 'Name', accessorKey: 'name' },
    { id: 'category', header: 'Category', accessorKey: 'category' },
    { id: 'downloads', header: 'Downloads', accessorKey: 'downloads' },
  ];
  const tTable0 = performance.now();
  const tableHtml = renderToStaticMarkup(
    createElement(DataTable, {
      data: rows,
      columns,
      getRowId: (r) => r.id,
      pageSize: 50,
    }),
  );
  const tableRenderMs = performance.now() - tTable0;

  const tButtons0 = performance.now();
  for (let i = 0; i < 200; i++) {
    renderToStaticMarkup(createElement(Button, { variant: 'solid' }, `Action ${i}`));
  }
  const buttons200Ms = performance.now() - tButtons0;

  const summary = {
    docsPortal: {
      initialJsCount: initialJsAssets.length,
      initialJsRawBytes: initialJsRaw,
      initialJsGzipBytes: initialJsGzip,
      initialJsFiles: initialJsAssets,
      initialCssFiles: initialCssAssets,
      totalLazyAndInitialJsRawBytes: allJsRaw,
      totalLazyAndInitialJsGzipBytes: allJsGzip,
      totalChunks: distAssets.length,
    },
    packageEntries: packageSizes,
    registryAndApiLoadMs: {
      registryDocsCount: registryDocs.length,
      registryLoadParseMs: Number(regLoadMs.toFixed(2)),
      apiPackageCount: apiDocs.length,
      apiLoadParseMs: Number(apiLoadMs.toFixed(2)),
    },
    searchBenchmarkMs: {
      iterations: searchTimings.length,
      p50: Number(searchTimings[Math.floor(searchTimings.length * 0.5)].toFixed(3)),
      p95: Number(searchTimings[Math.floor(searchTimings.length * 0.95)].toFixed(3)),
      max: Number(searchTimings[searchTimings.length - 1].toFixed(3)),
    },
    themeSwitchComputeMs: {
      themesTested: themeIds.length,
      iterations: themeTimings.length,
      p50: Number(themeTimings[Math.floor(themeTimings.length * 0.5)].toFixed(3)),
      p95: Number(themeTimings[Math.floor(themeTimings.length * 0.95)].toFixed(3)),
    },
    componentRenderBenchmarks: {
      dataTable500RowsSsrMs: Number(tableRenderMs.toFixed(2)),
      dataTableOutputBytes: tableHtml.length,
      buttons200RenderMs: Number(buttons200Ms.toFixed(2)),
    },
  };

  console.log(JSON.stringify(summary, null, 2));
}

main();
