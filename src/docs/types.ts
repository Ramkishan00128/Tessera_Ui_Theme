export type DocsSection =
  | 'overview'
  | 'guides'
  | 'components'
  | 'playground'
  | 'api'
  | 'registry'
  | 'theme-studio'
  | 'motion-studio';

export interface ExtractedPropDoc {
  name: string;
  type: string;
  required: boolean;
  defaultValue?: string;
  description: string;
  sourceSymbol?: string;
}

export interface ComponentExampleDoc {
  title: string;
  description: string;
  tsCode: string;
  jsCode: string;
  language: string;
  source: 'manifest' | 'derived';
}

export type DocCompletenessStatus = 'complete' | 'partial' | 'incomplete';

export interface RegistryItemDoc {
  id: string;
  name: string;
  description: string;
  category: string;
  type: string;
  version: string;
  channel: string;
  aliases: string[];
  tags: string[];
  motionTier: string;
  motionPreset: string | null;
  packageName: string;
  subpaths: string[];
  exports: string[];
  dependencies: string[];
  externalDependencies: Record<string, string>;
  externalNpmDeps: string[];
  peerDependencies: Record<string, string>;
  requiredCss: string[];
  requiredTokens: string[];
  compatibility: {
    react: string;
    nextjs: string;
    vite: string;
    rscSafe: boolean;
    typescriptRequired: boolean;
    tailwindModes: string[];
  };
  props: ExtractedPropDoc[];
  importStatement: string;
  examples: ComponentExampleDoc[];
  accessibilityNotes: string[];
  installCommands: {
    cli: {
      npm: string;
      pnpm: string;
      yarn: string;
      bun: string;
    };
    package: {
      npm: string;
      pnpm: string;
      yarn: string;
      bun: string;
    };
  };
  targetFiles: string[];
  documentation: {
    completeness: DocCompletenessStatus;
    missingFields: string[];
    checks: {
      hasDescription: boolean;
      hasProps: boolean;
      hasManifestExamples: boolean;
      hasAccessibilityNotes: boolean;
      hasPackageExport: boolean;
      hasInteractivePreview: boolean;
    };
  };
}

export interface ApiSymbolDoc {
  name: string;
  packageName: string;
  kind: 'component' | 'hook' | 'function' | 'interface' | 'type' | 'enum' | 'class' | 'const';
  subpaths: string[];
  signature: string;
  description: string;
  props: ExtractedPropDoc[];
}

export interface PackageApiDoc {
  name: string;
  dirName: string;
  version: string;
  description: string;
  exportSubpaths: string[];
  peerDependencies: string[];
  optionalPeerDependencies: string[];
  dependencies: string[];
  symbolCount: number;
  symbols: ApiSymbolDoc[];
}

export interface DocsCoverageSummary {
  generatedAt: string;
  registryVersion: string;
  totalPackages: number;
  totalApiSymbols: number;
  totalPropsExtracted: number;
  totalRegistryItems: number;
  completeness: Record<DocCompletenessStatus, number>;
  byCategory: Record<string, number>;
  metrics: {
    withDescription: number;
    withExtractedProps: number;
    withManifestExamples: number;
    withAccessibilityNotes: number;
    withPackageExport: number;
    withInteractivePreview: number;
  };
  packagesSummary: Array<{
    name: string;
    version: string;
    symbolCount: number;
    subpathCount: number;
  }>;
}

export interface GuideSectionBlock {
  heading: string;
  body: string;
  code?: {
    filename?: string;
    language: 'bash' | 'tsx' | 'jsx' | 'css' | 'json' | 'ts';
    content: string;
  };
  bullets?: string[];
}

export interface GuideTopic {
  id: string;
  group: 'Setup & Tooling' | 'Frameworks' | 'Styling & Motion' | 'Workflows & Upgrades';
  title: string;
  summary: string;
  sections: GuideSectionBlock[];
}
