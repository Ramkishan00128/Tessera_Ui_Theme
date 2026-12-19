import { z } from 'zod';
import {
  DEFAULT_TRUSTED_REGISTRY_HOSTS,
  assertSafeItemId,
  assertSafeRelativePath,
  assertValidSemver,
  computeSha256,
} from './security.ts';

export const REGISTRY_SCHEMA_VERSION = '2.0.0' as const;

export const RegistryCategorySchema = z.enum([
  'core',
  'forms',
  'navigation',
  'feedback',
  'layout',
  'data-display',
  'data-visualization',
  'advanced-interactions',
  'signature-animations',
  'dashboard-components',
  'themes',
  'blocks',
]);

export type RegistryCategory = z.infer<typeof RegistryCategorySchema>;

export const LegacyCategorySchema = z.enum([
  'actions',
  'display',
  'surfaces',
  'overlays',
  'data',
  'kinetic',
]);

export const RegistryChannelSchema = z.enum(['stable', 'beta', 'experimental']);
export type RegistryChannel = z.infer<typeof RegistryChannelSchema>;

export const RegistryItemTypeSchema = z.enum([
  'ui-component',
  'hook',
  'utility',
  'primitive',
  'theme',
  'animation',
  'block',
  'preset',
]);
export type RegistryItemType = z.infer<typeof RegistryItemTypeSchema>;

export const FrameworkTargetSchema = z.enum([
  'react-vite',
  'nextjs-app',
  'nextjs-pages',
  'react-custom',
]);
export type FrameworkTarget = z.infer<typeof FrameworkTargetSchema>;

export const StylingModeSchema = z.enum(['tailwind-v4', 'tailwind-v3', 'css-standalone']);
export type StylingMode = z.infer<typeof StylingModeSchema>;

export const DistributionModeSchema = z.enum(['npm-full', 'npm-hybrid', 'copy-source']);
export type DistributionMode = z.infer<typeof DistributionModeSchema>;

export const MotionModeSchema = z.enum(['css-only', 'motion-lazy', 'motion-full', 'none']);
export type MotionMode = z.infer<typeof MotionModeSchema>;

export const SemverStringSchema = z.string().refine(
  (value) => {
    try {
      assertValidSemver(value);
      return true;
    } catch {
      return false;
    }
  },
  { message: 'Must be a valid SemVer 2.0.0 string (e.g. 1.0.0 or 1.1.0-beta.1)' },
);

export const SafeItemIdSchema = z.string().refine(
  (value) => {
    try {
      assertSafeItemId(value);
      return true;
    } catch {
      return false;
    }
  },
  { message: 'Must be a lowercase kebab-case identifier (a-z, 0-9, -)' },
);

export const SafeRelativePathSchema = z.string().refine(
  (value) => {
    try {
      assertSafeRelativePath(value);
      return true;
    } catch {
      return false;
    }
  },
  { message: 'Must be a safe relative POSIX path without traversal' },
);

export const RegistryPropMetadataSchema = z.object({
  name: z.string().min(1),
  type: z.string().min(1),
  required: z.boolean().default(false),
  defaultValue: z.string().optional(),
  description: z.string().default(''),
});
export type RegistryPropMetadata = z.infer<typeof RegistryPropMetadataSchema>;

export const RegistryExampleSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(''),
  code: z.string().min(1),
  language: z.enum(['tsx', 'ts', 'jsx', 'js', 'css']).default('tsx'),
});
export type RegistryExample = z.infer<typeof RegistryExampleSchema>;

export const RegistryFileTypeSchema = z.enum([
  'component',
  'hook',
  'utility',
  'primitive',
  'style',
  'theme',
  'animation',
  'block',
  'config',
]);

export const RegistryFileManifestSchema = z.object({
  path: SafeRelativePathSchema,
  target: SafeRelativePathSchema,
  type: RegistryFileTypeSchema.default('component'),
  content: z.string(),
  sha256: z.string().regex(/^[a-f0-9]{64}$/i, 'Expected 64-char SHA-256 hex digest'),
  size: z.number().int().nonnegative().optional(),
  executable: z.literal(false).default(false),
});
export type RegistryFileManifest = z.infer<typeof RegistryFileManifestSchema>;

export const FrameworkCompatibilitySchema = z.object({
  react: z.string().default('>=18.0.0'),
  nextjs: z.string().default('>=14.0.0'),
  vite: z.string().default('>=5.0.0'),
  rscSafe: z.boolean().default(false),
  typescriptRequired: z.boolean().default(false),
  tailwindModes: z
    .array(StylingModeSchema)
    .default(['tailwind-v4', 'tailwind-v3', 'css-standalone']),
});
export type FrameworkCompatibility = z.infer<typeof FrameworkCompatibilitySchema>;

export const DeprecationInfoSchema = z.object({
  deprecated: z.boolean().default(false),
  message: z.string().optional(),
  replacement: z.string().optional(),
  removeIn: z.string().optional(),
});
export type DeprecationInfo = z.infer<typeof DeprecationInfoSchema>;

export const RegistryItemManifestSchema = z.object({
  schemaVersion: z.literal(REGISTRY_SCHEMA_VERSION).default(REGISTRY_SCHEMA_VERSION),
  id: SafeItemIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  category: RegistryCategorySchema,
  type: RegistryItemTypeSchema.default('ui-component'),
  version: SemverStringSchema,
  channel: RegistryChannelSchema.default('stable'),
  aliases: z.array(SafeItemIdSchema).default([]),
  tags: z.array(z.string()).default([]),
  exports: z.array(z.string()).default([]),
  files: z.array(RegistryFileManifestSchema).min(1),
  dependencies: z.array(z.string()).default([]),
  externalDependencies: z.record(z.string(), z.string()).default({}),
  peerDependencies: z.record(z.string(), z.string()).default({ react: '>=18.0.0' }),
  optionalDependencies: z.record(z.string(), z.string()).default({}),
  requiredUtilities: z.array(z.string()).default([]),
  requiredCss: z.array(z.string()).default([]),
  requiredTokens: z.array(z.string()).default([]),
  requiredThemes: z.array(z.string()).default([]),
  requiredAnimations: z.array(z.string()).default([]),
  requiredIcons: z.array(z.string()).default([]),
  motionTier: z.enum(['none', 'tier-1-css', 'tier-2-physics', 'tier-3-gsap']).default('none'),
  motionPreset: z.string().optional(),
  compatibility: FrameworkCompatibilitySchema.default(() => ({
    react: '>=18.0.0',
    nextjs: '>=14.0.0',
    vite: '>=5.0.0',
    rscSafe: false,
    typescriptRequired: false,
    tailwindModes: ['tailwind-v4', 'tailwind-v3', 'css-standalone'] as StylingMode[],
  })),
  props: z.array(RegistryPropMetadataSchema).default([]),
  examples: z.array(RegistryExampleSchema).default([]),
  installInstructions: z.array(z.string()).default([]),
  accessibilityNotes: z.array(z.string()).default([]),
  license: z.string().default('Apache-2.0'),
  deprecation: DeprecationInfoSchema.optional(),
  checksum: z
    .string()
    .regex(/^[a-f0-9]{64}$/i)
    .optional(),
});
export type RegistryItemManifest = z.infer<typeof RegistryItemManifestSchema>;

export const RegistryIndexEntrySchema = z.object({
  id: SafeItemIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  category: RegistryCategorySchema,
  type: RegistryItemTypeSchema,
  latestVersion: SemverStringSchema,
  versions: z.record(
    SemverStringSchema,
    z.object({
      manifestPath: SafeRelativePathSchema,
      channel: RegistryChannelSchema,
      checksum: z.string().regex(/^[a-f0-9]{64}$/i),
      deprecated: z.boolean().default(false),
    }),
  ),
  channel: RegistryChannelSchema,
  aliases: z.array(SafeItemIdSchema).default([]),
  tags: z.array(z.string()).default([]),
  dependencies: z.array(z.string()).default([]),
  externalDependencies: z.record(z.string(), z.string()).default({}),
  motionTier: z.enum(['none', 'tier-1-css', 'tier-2-physics', 'tier-3-gsap']).default('none'),
  fileCount: z.number().int().nonnegative(),
});
export type RegistryIndexEntry = z.infer<typeof RegistryIndexEntrySchema>;

export const RegistryPresetSchema = z.object({
  id: SafeItemIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  items: z.array(SafeItemIdSchema).min(1),
  theme: z.string().default('modern-light'),
  motionMode: MotionModeSchema.default('motion-lazy'),
});
export type RegistryPreset = z.infer<typeof RegistryPresetSchema>;

export const RegistryIndexV2Schema = z.object({
  schemaVersion: z.literal(REGISTRY_SCHEMA_VERSION),
  registryVersion: SemverStringSchema,
  generatedAt: z.string(),
  itemCount: z.number().int().nonnegative(),
  categories: z.record(z.string(), z.number().int().nonnegative()),
  items: z.array(RegistryIndexEntrySchema),
  presets: z.array(RegistryPresetSchema).default([]),
  aliasMap: z.record(z.string(), SafeItemIdSchema).default({}),
});
export type RegistryIndexV2 = z.infer<typeof RegistryIndexV2Schema>;

export const TesseraConfigV2Schema = z.object({
  $schema: z.string().optional(),
  schemaVersion: z.literal('2.0.0').default('2.0.0'),
  framework: FrameworkTargetSchema.default('react-vite'),
  language: z.enum(['ts', 'js']).default('ts'),
  distributionMode: DistributionModeSchema.default('copy-source'),
  stylingMode: StylingModeSchema.default('tailwind-v4'),
  motionMode: MotionModeSchema.default('motion-lazy'),
  theme: z.string().default('modern-light'),
  channel: RegistryChannelSchema.default('stable'),
  cssEntry: SafeRelativePathSchema.default('src/index.css'),
  srcDir: z.boolean().default(true),
  packageManager: z.enum(['npm', 'pnpm', 'yarn', 'bun']).default('npm'),
  aliases: z
    .object({
      components: z.string().default('@/components/ui'),
      primitives: z.string().default('@/components/primitives'),
      utils: z.string().default('@/lib/utils'),
      hooks: z.string().default('@/hooks'),
      themes: z.string().default('@/styles/themes'),
      animations: z.string().default('@/components/animations'),
      blocks: z.string().default('@/components/blocks'),
    })
    .default(() => ({
      components: '@/components/ui',
      primitives: '@/components/primitives',
      utils: '@/lib/utils',
      hooks: '@/hooks',
      themes: '@/styles/themes',
      animations: '@/components/animations',
      blocks: '@/components/blocks',
    })),
  registries: z
    .record(z.string(), z.string())
    .default({ '@tessera': 'https://tessera-ui.dev/registry' }),
  trustedRegistries: z.array(z.string()).default([...DEFAULT_TRUSTED_REGISTRY_HOSTS]),
});
export type TesseraConfigV2 = z.infer<typeof TesseraConfigV2Schema>;

export const LockfileItemEntrySchema = z.object({
  id: SafeItemIdSchema,
  version: SemverStringSchema,
  channel: RegistryChannelSchema.default('stable'),
  installedAt: z.string(),
  manifestChecksum: z.string().regex(/^[a-f0-9]{64}$/i),
  files: z.record(SafeRelativePathSchema, z.string().regex(/^[a-f0-9]{64}$/i)),
  externalDependencies: z.record(z.string(), z.string()).default({}),
});
export type LockfileItemEntry = z.infer<typeof LockfileItemEntrySchema>;

export const TesseraLockfileV2Schema = z.object({
  lockfileVersion: z.literal(2).default(2),
  updatedAt: z.string(),
  items: z.record(SafeItemIdSchema, LockfileItemEntrySchema).default({}),
});
export type TesseraLockfileV2 = z.infer<typeof TesseraLockfileV2Schema>;

export function createFileManifest(
  sourcePath: string,
  targetPath: string,
  content: string,
  type: z.infer<typeof RegistryFileTypeSchema> = 'component',
): RegistryFileManifest {
  const safePath = assertSafeRelativePath(sourcePath);
  const safeTarget = assertSafeRelativePath(targetPath);
  return {
    path: safePath,
    target: safeTarget,
    type,
    content,
    sha256: computeSha256(content),
    size: Buffer.byteLength(content, 'utf8'),
    executable: false,
  };
}

export function computeManifestChecksum(manifest: Omit<RegistryItemManifest, 'checksum'>): string {
  const canonical = JSON.stringify({
    id: manifest.id,
    version: manifest.version,
    channel: manifest.channel,
    files: manifest.files.map((f) => ({ target: f.target, sha256: f.sha256 })),
    dependencies: manifest.dependencies,
    externalDependencies: manifest.externalDependencies,
  });
  return computeSha256(canonical);
}

const LEGACY_TO_V2_CATEGORY: Record<string, RegistryCategory> = {
  actions: 'core',
  display: 'core',
  surfaces: 'core',
  overlays: 'feedback',
  data: 'data-display',
  kinetic: 'signature-animations',
};

export function mapLegacyCategory(category: string): RegistryCategory {
  if (RegistryCategorySchema.safeParse(category).success) {
    return category as RegistryCategory;
  }
  return LEGACY_TO_V2_CATEGORY[category] ?? 'core';
}

export function migrateV1ItemToV2(v1: {
  name: string;
  version: string;
  category: string;
  status?: 'alpha' | 'beta' | 'stable';
  rscSafe?: boolean;
  motionTier?: 'none' | 'tier-1-css' | 'tier-2-physics';
  description?: string;
  npmDependencies?: string[];
  registryDependencies?: string[];
  props?: RegistryPropMetadata[];
  files: Array<{ path: string; target: string; content: string; sha256: string }>;
}): RegistryItemManifest {
  const channel: RegistryChannel =
    v1.status === 'alpha' ? 'experimental' : v1.status === 'beta' ? 'beta' : 'stable';
  const extDeps: Record<string, string> = {};
  for (const dep of v1.npmDependencies ?? []) {
    extDeps[dep] = '*';
  }
  const base = {
    schemaVersion: REGISTRY_SCHEMA_VERSION,
    id: v1.name,
    name: v1.name
      .split('-')
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(' '),
    description: v1.description || `Tessera UI ${v1.name} component`,
    category: mapLegacyCategory(v1.category),
    type: 'ui-component' as const,
    version: v1.version,
    channel,
    aliases: [],
    tags: [mapLegacyCategory(v1.category)],
    exports: [],
    files: v1.files.map((f) => createFileManifest(f.path, f.target, f.content, 'component')),
    dependencies: v1.registryDependencies ?? [],
    externalDependencies: extDeps,
    peerDependencies: { react: '>=18.0.0' },
    optionalDependencies: {},
    requiredUtilities: ['cx'],
    requiredCss: [],
    requiredTokens: [],
    requiredThemes: [],
    requiredAnimations: [],
    requiredIcons: [],
    motionTier: v1.motionTier ?? 'none',
    compatibility: {
      react: '>=18.0.0',
      nextjs: '>=14.0.0',
      vite: '>=5.0.0',
      rscSafe: v1.rscSafe ?? false,
      typescriptRequired: false,
      tailwindModes: ['tailwind-v4', 'tailwind-v3', 'css-standalone'] as StylingMode[],
    },
    props: v1.props ?? [],
    examples: [],
    installInstructions: [],
    accessibilityNotes: [],
    license: 'Apache-2.0',
  };
  return RegistryItemManifestSchema.parse({
    ...base,
    checksum: computeManifestChecksum(base),
  });
}

export function migrateV1ConfigToV2(v1: {
  distributionMode?: 'npm-full' | 'npm-hybrid' | 'copy-source';
  stylingMode?: 'tailwind-v4' | 'tailwind-v3' | 'css-standalone';
  motionMode?: 'css-only' | 'motion-lazy' | 'none';
  theme?: string;
  aliases?: {
    components?: string;
    primitives?: string;
    utils?: string;
  };
  registries?: Record<string, string>;
}): TesseraConfigV2 {
  return TesseraConfigV2Schema.parse({
    schemaVersion: '2.0.0',
    distributionMode: v1.distributionMode ?? 'copy-source',
    stylingMode: v1.stylingMode ?? 'tailwind-v4',
    motionMode: v1.motionMode ?? 'motion-lazy',
    theme: v1.theme ?? 'modern-light',
    aliases: {
      components: v1.aliases?.components ?? '@/components/ui',
      primitives: v1.aliases?.primitives ?? '@/components/primitives',
      utils: v1.aliases?.utils ?? '@/lib/utils',
      hooks: '@/hooks',
      themes: '@/styles/themes',
      animations: '@/components/animations',
      blocks: '@/components/blocks',
    },
    registries: v1.registries ?? { '@tessera': 'https://tessera-ui.dev/registry' },
  });
}
