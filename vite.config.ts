import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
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
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
              return 'react-vendor';
            }
            if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) {
              return 'motion-vendor';
            }
            if (id.includes('node_modules/lucide-react') || id.includes('packages/icons/')) {
              return 'icons';
            }
            if (id.includes('src/generated/api-reference.json')) {
              return 'docs-api-json';
            }
            if (id.includes('src/generated/registry-docs.json')) {
              return 'docs-registry-json';
            }
            if (id.includes('packages/themes/') || id.includes('packages/tokens/')) {
              return 'themes-tokens';
            }
            return undefined;
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        '@tessera-ui/utils': path.resolve(__dirname, 'packages/utils/src/index.ts'),
        '@tessera-ui/tokens': path.resolve(__dirname, 'packages/tokens/src/index.ts'),
        '@tessera-ui/core': path.resolve(__dirname, 'packages/core/src/index.tsx'),
        '@tessera-ui/hooks': path.resolve(__dirname, 'packages/hooks/src/index.ts'),
        '@tessera-ui/themes/all.css': path.resolve(__dirname, 'packages/themes/dist/all.css'),
        '@tessera-ui/themes': path.resolve(__dirname, 'packages/themes/src/index.ts'),
        '@tessera-ui/icons': path.resolve(__dirname, 'packages/icons/src/index.tsx'),
        '@tessera-ui/primitives': path.resolve(__dirname, 'packages/primitives/src/index.ts'),
        '@tessera-ui/motion/springs.css': path.resolve(
          __dirname,
          'packages/motion/src/springs.css',
        ),
        '@tessera-ui/motion/framer': path.resolve(__dirname, 'packages/motion/src/framer.tsx'),
        '@tessera-ui/motion/gsap': path.resolve(__dirname, 'packages/motion/src/gsap.tsx'),
        '@tessera-ui/motion': path.resolve(__dirname, 'packages/motion/src/index.tsx'),
        '@tessera-ui/components/styles.css': path.resolve(
          __dirname,
          'packages/components/src/styles.css',
        ),
        '@tessera-ui/components/rhf': path.resolve(
          __dirname,
          'packages/components/src/forms/rhf.tsx',
        ),
        '@tessera-ui/components': path.resolve(__dirname, 'packages/components/src/index.ts'),
        '@tessera-ui/registry': path.resolve(__dirname, 'packages/registry/src/index.ts'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
