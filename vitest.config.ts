import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@tessera-ui/utils': path.resolve(rootDir, 'packages/utils/src/index.ts'),
      '@tessera-ui/tokens': path.resolve(rootDir, 'packages/tokens/src/index.ts'),
      '@tessera-ui/core': path.resolve(rootDir, 'packages/core/src/index.tsx'),
      '@tessera-ui/hooks': path.resolve(rootDir, 'packages/hooks/src/index.ts'),
      '@tessera-ui/themes': path.resolve(rootDir, 'packages/themes/src/index.ts'),
      '@tessera-ui/icons': path.resolve(rootDir, 'packages/icons/src/index.tsx'),
      '@tessera-ui/primitives': path.resolve(rootDir, 'packages/primitives/src/index.ts'),
      '@tessera-ui/motion/framer': path.resolve(rootDir, 'packages/motion/src/framer.tsx'),
      '@tessera-ui/motion/gsap': path.resolve(rootDir, 'packages/motion/src/gsap.tsx'),
      '@tessera-ui/motion': path.resolve(rootDir, 'packages/motion/src/index.tsx'),
      '@tessera-ui/components/rhf': path.resolve(rootDir, 'packages/components/src/forms/rhf.tsx'),
      '@tessera-ui/components': path.resolve(rootDir, 'packages/components/src/index.ts'),
      '@tessera-ui/registry-schema': path.resolve(rootDir, 'packages/registry-schema/src/index.ts'),
      '@tessera-ui/dependency-resolver': path.resolve(
        rootDir,
        'packages/dependency-resolver/src/index.ts',
      ),
      '@tessera-ui/project-detector': path.resolve(
        rootDir,
        'packages/project-detector/src/index.ts',
      ),
      '@tessera-ui/registry': path.resolve(rootDir, 'packages/registry/src/index.ts'),
      '@tessera-ui/installer': path.resolve(rootDir, 'packages/installer/src/index.ts'),
      '@tessera-ui/cli': path.resolve(rootDir, 'packages/cli/src/index.ts'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: [path.resolve(rootDir, 'tests/setup.ts')],
    include: ['packages/*/tests/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
  },
});
