import path from 'node:path';
import { findWorkspaceRoot, writeStaticRegistry } from './loader.ts';

const wsRoot = findWorkspaceRoot() ?? process.cwd();
const outDir = path.join(wsRoot, 'registry');
const pkgRegistryDir = path.join(wsRoot, 'packages/registry/registry');

const built = writeStaticRegistry(outDir, wsRoot);
writeStaticRegistry(pkgRegistryDir, wsRoot);

console.log(
  `Generated Tessera static registry v${built.index.registryVersion} (${built.index.itemCount} items) -> ${outDir} & ${pkgRegistryDir}`,
);
