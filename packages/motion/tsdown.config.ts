import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: {
    index: 'src/index.tsx',
    framer: 'src/framer.tsx',
    gsap: 'src/gsap.tsx',
  },
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  external: ['react', 'motion', 'motion/react', 'gsap', /^@tessera-ui\//],
});
