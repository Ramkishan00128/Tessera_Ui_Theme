import type { GuideTopic } from './types.ts';

export const GUIDE_TOPICS: GuideTopic[] = [
  {
    id: 'installation',
    group: 'Setup & Tooling',
    title: 'Installation Overview',
    summary:
      'Install versioned @tessera-ui/* npm packages or pull self-owned component source into your repository via the CLI.',
    sections: [
      {
        heading: 'Install Core Runtime Packages',
        body: 'Tessera UI ships 15 focused packages under the @tessera-ui scope. Start with components, core providers, icons, tokens, and themes.',
        code: {
          language: 'bash',
          content:
            'npm install @tessera-ui/components @tessera-ui/core @tessera-ui/icons @tessera-ui/tokens @tessera-ui/themes',
        },
      },
      {
        heading: 'Optional Animation & Form Adapters',
        body: 'CSS-first motion works out of the box with zero runtime animation packages. Install motion or gsap only if you enable Tier 2 physics or Tier 3 timelines.',
        code: {
          language: 'bash',
          content: 'npm install @tessera-ui/motion motion gsap\nnpm install react-hook-form zod',
        },
      },
    ],
  },
  {
    id: 'project-init',
    group: 'Setup & Tooling',
    title: 'Project Initialization',
    summary:
      'Use tessera-ui init to detect your framework, styling engine, CSS entry, and package manager automatically.',
    sections: [
      {
        heading: 'Run Interactive or Flag-Driven Init',
        body: 'The initializer inspects package.json, tsconfig.json, Next.js or Vite entry directories, and writes a Schema v2 tessera.config.json file.',
        code: {
          language: 'bash',
          content: 'npx tessera-ui init --mode npm-hybrid --theme modern-light --motion css-only',
        },
      },
      {
        heading: 'Generated tessera.config.json',
        body: 'Project configuration stores distribution mode, styling mode, motion tier, default theme, and workspace import aliases.',
        code: {
          filename: 'tessera.config.json',
          language: 'json',
          content: `{
  "schemaVersion": "2.0.0",
  "distributionMode": "npm-hybrid",
  "stylingMode": "tailwind-v4",
  "motionMode": "css-only",
  "theme": "modern-light",
  "channel": "stable",
  "aliases": {
    "components": "@/components/ui",
    "primitives": "@/components/primitives",
    "hooks": "@/hooks",
    "utils": "@/lib/utils"
  }
}`,
        },
      },
    ],
  },
  {
    id: 'framework-compatibility',
    group: 'Setup & Tooling',
    title: 'Framework Compatibility',
    summary:
      'Verified peer compatibility across React 19, Vite, and Next.js App Router & Pages Router builds.',
    sections: [
      {
        heading: 'Supported Runtimes & Peer Requirements',
        body: 'All 15 workspace packages target Node >=22 for tooling and React >=19.0.0 with native ref-as-prop semantics and ESM exports.',
        bullets: [
          'React 19.0+ & React DOM 19.0+ (ref-as-prop without legacy forwardRef shims)',
          'Vite 5+ / 6+ / 8+ with @tailwindcss/vite or PostCSS',
          'Next.js 14+ / 15+ / 16+ App Router (RSC-safe tokens, typography, and layout primitives)',
          'Next.js Pages Router with document-level zero-FOUC theme hydration script',
        ],
      },
      {
        heading: 'Audit Existing React Compatibility',
        body: 'Use the built-in CLI migration analyzer to check whether react or react-dom in package.json needs upgrading from React 18.',
        code: {
          language: 'bash',
          content: 'npx tessera-ui migrate --migration react19-compat-audit',
        },
      },
    ],
  },
  {
    id: 'react-vite',
    group: 'Frameworks',
    title: 'React + Vite Setup',
    summary:
      'Import semantic tokens, built-in themes, and component stylesheets once at your Vite app entry.',
    sections: [
      {
        heading: '1. Import Design Tokens, Themes & Component Styles',
        body: 'Order matters: load Tailwind v4 + token mappings, then theme definitions, then component and spring stylesheets.',
        code: {
          filename: 'src/index.css',
          language: 'css',
          content: `@import 'tailwindcss';
@custom-variant dark (&:where(.dark, .dark *));
@import '@tessera-ui/themes/all.css';
@import '@tessera-ui/tokens/tailwind';
@import '@tessera-ui/components/styles.css';
@import '@tessera-ui/motion/springs.css';`,
        },
      },
      {
        heading: '2. Wrap Your Root Application',
        body: 'Mount TesseraProvider (with optional TesseraMotionProvider, TooltipProvider, and ToastProvider) inside src/App.tsx.',
        code: {
          filename: 'src/App.tsx',
          language: 'tsx',
          content: `import { Button, ToastProvider, TooltipProvider } from '@tessera-ui/components';
import { TesseraProvider } from '@tessera-ui/core';
import { TesseraMotionProvider } from '@tessera-ui/motion';

export function App() {
  return (
    <TesseraProvider theme="modern-light" colorScheme="system" density="comfortable">
      <TesseraMotionProvider reducedMotion="user">
        <TooltipProvider>
          <ToastProvider>
            <Button variant="solid">Ready to build</Button>
          </ToastProvider>
        </TooltipProvider>
      </TesseraMotionProvider>
    </TesseraProvider>
  );
}`,
        },
      },
    ],
  },
  {
    id: 'nextjs-app-router',
    group: 'Frameworks',
    title: 'Next.js App Router Setup',
    summary:
      'Zero-FOUC SSR theme script plus clean Client Component boundaries for interactive overlays and motion.',
    sections: [
      {
        heading: '1. Inject Zero-FOUC Theme Script in Root Layout',
        body: 'Use getThemeInitScript() from @tessera-ui/themes in app/layout.tsx so data-theme and dark mode match before first paint.',
        code: {
          filename: 'app/layout.tsx',
          language: 'tsx',
          content: `import './globals.css';
import { getThemeInitScript } from '@tessera-ui/themes';
import { Providers } from './providers';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: getThemeInitScript({ defaultTheme: 'modern-light' }) }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}`,
        },
      },
      {
        heading: '2. Client Providers Wrapper',
        body: 'Interactive context providers (TesseraProvider, TesseraMotionProvider, ToastProvider) carry "use client" directives.',
        code: {
          filename: 'app/providers.tsx',
          language: 'tsx',
          content: `'use client';

import type { ReactNode } from 'react';
import { ToastProvider, TooltipProvider } from '@tessera-ui/components';
import { TesseraProvider } from '@tessera-ui/core';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <TesseraProvider theme="modern-light" colorScheme="system">
      <TooltipProvider>
        <ToastProvider>{children}</ToastProvider>
      </TooltipProvider>
    </TesseraProvider>
  );
}`,
        },
      },
    ],
  },
  {
    id: 'nextjs-pages-router',
    group: 'Frameworks',
    title: 'Next.js Pages Router Setup',
    summary:
      'Wire _document.tsx for pre-paint theme initialization and _app.tsx for global tokens and providers.',
    sections: [
      {
        heading: '1. Document Script (_document.tsx)',
        body: 'Emit the theme initialization script inside NextDocument Head before interactive hydration.',
        code: {
          filename: 'pages/_document.tsx',
          language: 'tsx',
          content: `import { Head, Html, Main, NextScript } from 'next/document';
import { getThemeInitScript } from '@tessera-ui/themes';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <script dangerouslySetInnerHTML={{ __html: getThemeInitScript({ defaultTheme: 'modern-light' }) }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}`,
        },
      },
      {
        heading: '2. App Root (_app.tsx)',
        body: 'Import CSS assets once inside pages/_app.tsx and wrap Component with TesseraProvider.',
        code: {
          filename: 'pages/_app.tsx',
          language: 'tsx',
          content: `import type { AppProps } from 'next/app';
import '@tessera-ui/themes/all.css';
import '@tessera-ui/tokens/css';
import '@tessera-ui/components/styles.css';
import { TesseraProvider } from '@tessera-ui/core';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <TesseraProvider theme="modern-light">
      <Component {...pageProps} />
    </TesseraProvider>
  );
}`,
        },
      },
    ],
  },
  {
    id: 'javascript-projects',
    group: 'Frameworks',
    title: 'JavaScript Projects (.jsx / .mjs)',
    summary:
      'Use Tessera UI seamlessly in plain JavaScript React codebases with clean ESM imports.',
    sections: [
      {
        heading: 'Zero TypeScript Requirement',
        body: 'All packages publish compiled ESM (.mjs) bundles alongside optional .d.mts types. Registry components report typescriptRequired: false.',
        code: {
          filename: 'src/DashboardActions.jsx',
          language: 'jsx',
          content: `import { useState } from 'react';
import { Badge, Button, Card, CardContent, Stack } from '@tessera-ui/components';

export function DashboardActions() {
  const [saved, setSaved] = useState(false);

  return (
    <Card>
      <CardContent>
        <Stack direction="horizontal" gap="md" align="center">
          <Button variant="solid" onClick={() => setSaved(true)}>
            Save Configuration
          </Button>
          <Badge tone={saved ? 'success' : 'neutral'}>
            {saved ? 'Saved' : 'Draft'}
          </Badge>
        </Stack>
      </CardContent>
    </Card>
  );
}`,
        },
      },
    ],
  },
  {
    id: 'typescript-projects',
    group: 'Frameworks',
    title: 'TypeScript Projects',
    summary:
      'Strict TypeScript declarations across all 15 packages with exported *Props types and subpath exports.',
    sections: [
      {
        heading: 'Recommended tsconfig.json Options',
        body: 'Ensure moduleResolution supports modern package.json "exports" maps ("bundler" or "nodenext").',
        code: {
          filename: 'tsconfig.json',
          language: 'json',
          content: `{
  "compilerOptions": {
    "target": "ES2023",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true
  }
}`,
        },
      },
      {
        heading: 'Typed Subpath & Component Props Imports',
        body: 'Every component exports its Props interface and union literals directly from both the barrel and subpath entrypoints.',
        code: {
          filename: 'src/TypedTrigger.tsx',
          language: 'tsx',
          content: `import { Button, type ButtonProps } from '@tessera-ui/components/button';

export function TypedTrigger({ children, variant = 'outline', ...props }: ButtonProps) {
  return (
    <Button variant={variant} {...props}>
      {children}
    </Button>
  );
}`,
        },
      },
    ],
  },
  {
    id: 'tailwind-setup',
    group: 'Styling & Motion',
    title: 'Tailwind CSS v3, v4 & Standalone CSS',
    summary:
      'Choose between Tailwind v4 @theme mappings, Tailwind v3 theme extensions, or pure standalone CSS custom properties.',
    sections: [
      {
        heading: 'Tailwind v4 Mode (Default)',
        body: 'Import @tessera-ui/tokens/tailwind alongside @import "tailwindcss" to expose --color-surface, --color-ink-primary, and radius tokens as utilities.',
        code: {
          filename: 'src/styles.css',
          language: 'css',
          content: `@import 'tailwindcss';
@custom-variant dark (&:where(.dark, .dark *));
@import '@tessera-ui/tokens/tailwind';
@import '@tessera-ui/themes/all.css';
@import '@tessera-ui/components/styles.css';`,
        },
      },
      {
        heading: 'Standalone CSS / Tailwind v3 Mode',
        body: 'Without Tailwind v4 utilities, import @tessera-ui/tokens/css (pure CSS custom properties) and component classes still work identically.',
        code: {
          filename: 'src/main.ts',
          language: 'ts',
          content: `import '@tessera-ui/tokens/css';
import '@tessera-ui/themes/modern-light.css';
import '@tessera-ui/components/styles.css';`,
        },
      },
    ],
  },
  {
    id: 'package-managers',
    group: 'Styling & Motion',
    title: 'npm, pnpm, Yarn & Bun',
    summary:
      'Workspace-safe CLI detection automatically adapts generated commands to your lockfile.',
    sections: [
      {
        heading: 'Install Across Package Managers',
        body: 'project-detector checks pnpm-lock.yaml, bun.lock / bun.lockb, yarn.lock, and package-lock.json when running CLI commands.',
        code: {
          language: 'bash',
          content: `# npm
npm install @tessera-ui/components @tessera-ui/core @tessera-ui/themes

# pnpm
pnpm add @tessera-ui/components @tessera-ui/core @tessera-ui/themes

# yarn
yarn add @tessera-ui/components @tessera-ui/core @tessera-ui/themes

# bun
bun add @tessera-ui/components @tessera-ui/core @tessera-ui/themes`,
        },
      },
    ],
  },
  {
    id: 'theme-configuration',
    group: 'Styling & Motion',
    title: 'Theme Configuration & Token Schema',
    summary:
      'Switch between 17 shipped theme presets, compose partial overrides with extendTheme, or export portable CSS/JSON bundles.',
    sections: [
      {
        heading: 'Extend & Apply Custom Themes',
        body: 'Themes conform to Schema v2.0.0 with OKLCH color roles, typography fonts, radius scales, density, and motion profiles.',
        code: {
          filename: 'src/brand-theme.ts',
          language: 'ts',
          content: `import { extendTheme, applyThemeToDocument } from '@tessera-ui/themes';

export const brandTheme = extendTheme('modern-light', {
  id: 'acme-brand',
  label: 'Acme Brand',
  lightOverrides: {
    accentSolid: 'oklch(0.55 0.19 255)',
  },
});

applyThemeToDocument(brandTheme, 'light');`,
        },
      },
    ],
  },
  {
    id: 'motion-configuration',
    group: 'Styling & Motion',
    title: 'Motion & Animation Engine',
    summary:
      'Progressive 3-tier architecture: CSS keyframes first, lazy-loaded Motion physics, and optional GSAP timeline orchestration.',
    sections: [
      {
        heading: 'Opt Into Physics or Keep Zero-Runtime CSS',
        body: 'By default components emit token CSS variables and compositor transforms. Pass framerAdapter to TesseraMotionProvider for spring physics with automatic reduced-motion enforcement.',
        code: {
          filename: 'src/MotionSetup.tsx',
          language: 'tsx',
          content: `import { TesseraMotionProvider } from '@tessera-ui/motion';
import { framerAdapter } from '@tessera-ui/motion/framer';

export function MotionSetup({ children }: { children: React.ReactNode }) {
  return (
    <TesseraMotionProvider
      adapter={framerAdapter}
      preset="spring"
      reducedMotion="user"
    >
      {children}
    </TesseraMotionProvider>
  );
}`,
        },
      },
    ],
  },
  {
    id: 'cli-workflow',
    group: 'Workflows & Upgrades',
    title: 'CLI Component Workflow',
    summary:
      'Discover, inspect dependency DAGs, add with conflict strategies, validate checksums, and diagnose environment health.',
    sections: [
      {
        heading: 'Essential CLI Commands',
        body: 'Every registry item supports dependency tree inspection, dry-run previewing, and SHA-256 lockfile verification.',
        code: {
          language: 'bash',
          content: `npx tessera-ui list --category core
npx tessera-ui inspect kanban-board
npx tessera-ui add button card data-table --dry-run
npx tessera-ui validate
npx tessera-ui doctor`,
        },
      },
    ],
  },
  {
    id: 'copy-vs-package',
    group: 'Workflows & Upgrades',
    title: 'Copy-Source vs NPM Package Mode',
    summary:
      'Compare editable source ownership via CLI copy-source against zero-maintenance npm package upgrades.',
    sections: [
      {
        heading: 'Choosing Your Distribution Strategy',
        body: 'Both workflows share identical design tokens, theme CSS, and ARIA behavior.',
        bullets: [
          'npm-full / npm-hybrid: Best for multi-app teams wanting semver updates, strict subpath tree-shaking, and clean upgrades without local template maintenance.',
          'copy-source: Copies component files straight into components/ui/*, rewriting @tessera-ui/primitives & @tessera-ui/utils imports to your configured tsconfig aliases for total local customization.',
        ],
      },
    ],
  },
  {
    id: 'migration-troubleshooting',
    group: 'Workflows & Upgrades',
    title: 'Migration & Troubleshooting',
    summary:
      'Safely preview and apply automated config/import migrations and diagnose styling or checksum warnings.',
    sections: [
      {
        heading: 'Run Built-in Migrations',
        body: 'tessera-ui migrate runs in safe dry-run mode by default. Pass --apply to upgrade legacy tessera.json files or split RhfFormField subpath imports.',
        code: {
          language: 'bash',
          content: `npx tessera-ui migrate --list
npx tessera-ui migrate
npx tessera-ui migrate --apply`,
        },
      },
      {
        heading: 'Common Troubleshooting Checks',
        body: 'If styles appear unstyled or a component fails checksum checks:',
        bullets: [
          'Unstyled components: Confirm @tessera-ui/tokens/css (or /tailwind), @tessera-ui/themes/all.css, and @tessera-ui/components/styles.css are imported.',
          'Optional RHF peer error: Import RhfFormField from @tessera-ui/components/rhf rather than root barrel if react-hook-form is intentionally excluded.',
          'Lockfile checksum drift: Run npx tessera-ui validate to identify locally edited copy-source files vs registry SHA-256 hashes.',
        ],
      },
    ],
  },
];
