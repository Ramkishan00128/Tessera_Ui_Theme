# @tessera-ui/core

Runtime configuration context (`TesseraProvider`, `ThemeScope`, `useTesseraConfig`), density scaling contracts, scoped component overrides, and dev diagnostics for Tessera UI.

## Installation

```bash
npm install @tessera-ui/core
```

**Peer Dependencies**: `react@^19.0.0`

## Usage

```tsx
import { TesseraProvider } from '@tessera-ui/core';

export function Root({ children }: { children: React.ReactNode }) {
  return (
    <TesseraProvider theme="modern-light" density="comfortable" motionMode="css">
      {children}
    </TesseraProvider>
  );
}
```

## License

Apache-2.0
