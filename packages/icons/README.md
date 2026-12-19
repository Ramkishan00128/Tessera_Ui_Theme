# @tessera-ui/icons

Crisp geometric architectural SVG icon primitives and `IconProvider` context for Tessera UI.

## Installation

```bash
npm install @tessera-ui/icons
```

**Peer Dependencies**: `react@^19.0.0`

## Usage

```tsx
import { IconProvider, CheckIcon, SearchIcon } from '@tessera-ui/icons';

export function App() {
  return (
    <IconProvider size={16} strokeWidth={1.75}>
      <SearchIcon />
      <CheckIcon label="Verified" />
    </IconProvider>
  );
}
```

## License

Apache-2.0
