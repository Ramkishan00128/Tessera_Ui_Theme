# @tessera-ui/utils

Zero-bloat runtime utilities (`cx`, `tv`, `composeRefs`, `mergeProps`, `clamp`, `invariant`, `KEYS`, `isBrowser`, `resolveResponsiveValue`) for Tessera UI.

## Installation

```bash
npm install @tessera-ui/utils
```

## Usage

```ts
import { cx, tv, composeRefs } from '@tessera-ui/utils';

const badge = tv({
  base: 'ts-badge',
  variants: { tone: { neutral: 'ts-badge--neutral', accent: 'ts-badge--accent' } },
  defaultVariants: { tone: 'neutral' },
});
```

## License

Apache-2.0
