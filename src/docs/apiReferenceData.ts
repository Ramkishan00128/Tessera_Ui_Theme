import apiReferenceRaw from '../generated/api-reference.json';
import type { PackageApiDoc } from './types.ts';

export const API_REFERENCE_PACKAGES = apiReferenceRaw as unknown as PackageApiDoc[];
