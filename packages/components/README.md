# @tessera-ui/components

Accessible, dual-mode (Tailwind CSS v4 + standalone CSS) styled React UI components, data grids, charts, and signature interactive surfaces for Tessera UI.

## Installation

```bash
npm install @tessera-ui/components @tessera-ui/themes
```

**Peer Dependencies**:
- Required: `react@^19.0.0`, `react-dom@^19.0.0`
- Optional: `react-hook-form@^7.0.0` (for `@tessera-ui/components/rhf`), `zod@^3.23.0 || ^4.0.0`, `motion@^12.0.0`

## CSS Setup

```ts
import '@tessera-ui/themes/modern-light.css';
import '@tessera-ui/components/styles.css';
```

## Granular Subpath Imports (Recommended for Optimal Tree-Shaking)

```tsx
import { Button } from '@tessera-ui/components/button';
import { Dialog, DialogContent, DialogTrigger } from '@tessera-ui/components/dialog';
import { DataTable } from '@tessera-ui/components/data-table';
import { SpotlightCard } from '@tessera-ui/components/spotlight-card';
import { RhfFormField, createZodResolver } from '@tessera-ui/components/rhf';
```

## License

Apache-2.0
