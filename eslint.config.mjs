import { reactConfig } from '@tessera-ui/eslint-config';

export default [
  {
    ignores: ['playwright-report/**', 'test-results/**', 'lighthouse-results/**'],
  },
  ...reactConfig,
  {
    files: ['packages/*/src/**/*.{ts,tsx}', 'tests/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    files: ['apps/*/src/main.tsx', 'examples/*/src/main.tsx', 'examples/nextjs-app/app/**/*.tsx'],
    rules: {
      'react-refresh/only-export-components': ['warn', { allowExportNames: ['metadata'] }],
    },
  },
];
