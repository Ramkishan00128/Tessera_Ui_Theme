import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'inject-production-csp',
      apply: 'build',
      transformIndexHtml() {
        return [
          {
            tag: 'meta',
            attrs: {
              'http-equiv': 'Content-Security-Policy',
              content:
                "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
            },
            injectTo: 'head',
          },
        ];
      },
    },
  ],
  resolve: {
    alias: {
      '@tessera-ui/utils': path.resolve(rootDir, 'packages/utils/src/index.ts'),
      '@tessera-ui/tokens': path.resolve(rootDir, 'packages/tokens/src/index.ts'),
      '@tessera-ui/core': path.resolve(rootDir, 'packages/core/src/index.tsx'),
      '@tessera-ui/hooks': path.resolve(rootDir, 'packages/hooks/src/index.ts'),
      '@tessera-ui/themes/all.css': path.resolve(rootDir, 'packages/themes/dist/all.css'),
      '@tessera-ui/themes': path.resolve(rootDir, 'packages/themes/src/index.ts'),
      '@tessera-ui/icons': path.resolve(rootDir, 'packages/icons/src/index.tsx'),
      '@tessera-ui/primitives': path.resolve(rootDir, 'packages/primitives/src/index.ts'),
      '@tessera-ui/motion/springs.css': path.resolve(rootDir, 'packages/motion/src/springs.css'),
      '@tessera-ui/motion/framer': path.resolve(rootDir, 'packages/motion/src/framer.tsx'),
      '@tessera-ui/motion/gsap': path.resolve(rootDir, 'packages/motion/src/gsap.tsx'),
      '@tessera-ui/motion': path.resolve(rootDir, 'packages/motion/src/index.tsx'),
      '@tessera-ui/components/styles.css': path.resolve(
        rootDir,
        'packages/components/src/styles.css',
      ),
      '@tessera-ui/components/rhf': path.resolve(rootDir, 'packages/components/src/forms/rhf.tsx'),
      '@tessera-ui/components': path.resolve(rootDir, 'packages/components/src/index.ts'),
    },
  },
});
