# Component Installation Guide

## Quick Start

1. **Initialize your React, Vite, or Next.js project**:

```bash
npx tessera-ui init --yes
```

2. **Install Core, Form, Advanced, and Animated Components**:

```bash
npx tessera-ui add button input data-table spotlight-card magnetic-button
```

3. **Install Built-In Themes**:

```bash
npx tessera-ui add theme-midnight
# Or: theme-aurora, theme-obsidian, theme-glass, theme-ocean, theme-forest
```

4. **Preview Changes Safely Before Writing**:

```bash
npx tessera-ui add command-palette --dry-run
```

5. **Inspect Dependency Graph & Verify Checksums**:

```bash
npx tessera-ui inspect dialog
npx tessera-ui validate
npx tessera-ui doctor
```

## Distribution Modes

- `copy-source` *(default for standalone CLI installs)*: Copies clean, dependency-rewritten TypeScript or JavaScript source files directly into your project (`src/components/ui`, `src/lib/utils`, `src/styles`), wiring `tessera-tokens.css` and `tessera-components.css` into your CSS entry point automatically.
- `npm-hybrid`: Installs component source files while importing shared primitives and utilities from published `@tessera-ui/*` packages.
- `npm-full`: Uses published `@tessera-ui/components`, `@tessera-ui/themes`, and `@tessera-ui/motion` npm packages directly.
