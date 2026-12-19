import docsCoverageRaw from '../generated/docs-coverage.json';
import type { DocsCoverageSummary } from './types.ts';

export const DOCS_COVERAGE = docsCoverageRaw as unknown as DocsCoverageSummary;

export const CATEGORY_LABELS: Record<string, string> = {
  core: 'Core & Basics',
  forms: 'Forms & Inputs',
  navigation: 'Navigation',
  feedback: 'Feedback & Overlays',
  layout: 'Layout',
  'data-display': 'Data Display',
  'advanced-interactions': 'Advanced Interactions',
  'data-visualization': 'Data Visualization',
  'dashboard-components': 'Dashboard & Cards',
  'signature-animations': 'Signature Animations',
  blocks: 'Composite Blocks',
  themes: 'Themes & Styles',
};

export const CATEGORY_ORDER: string[] = [
  'core',
  'forms',
  'navigation',
  'feedback',
  'layout',
  'data-display',
  'advanced-interactions',
  'data-visualization',
  'dashboard-components',
  'signature-animations',
  'blocks',
  'themes',
];

export type PackageManagerId = 'npm' | 'pnpm' | 'yarn' | 'bun';
