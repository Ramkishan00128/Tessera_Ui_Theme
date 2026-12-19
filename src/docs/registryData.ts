import registryDocsRaw from '../generated/registry-docs.json';
import type { RegistryItemDoc } from './types.ts';

export const REGISTRY_DOCS = registryDocsRaw as unknown as RegistryItemDoc[];

export const REGISTRY_BY_ID = new Map<string, RegistryItemDoc>(
  REGISTRY_DOCS.map((item) => [item.id, item]),
);
