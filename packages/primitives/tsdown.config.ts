import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    dialog: 'src/dialog.tsx',
    popover: 'src/popover.tsx',
    tooltip: 'src/tooltip.tsx',
    menu: 'src/menu.tsx',
    select: 'src/select.tsx',
    tabs: 'src/tabs.tsx',
    accordion: 'src/accordion.tsx',
    checkbox: 'src/checkbox.tsx',
    'radio-group': 'src/radio-group.tsx',
    switch: 'src/switch.tsx',
    combobox: 'src/combobox.tsx',
  },
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  external: ['react', 'react-dom', '@floating-ui/dom', /^@tessera-ui\//],
});
