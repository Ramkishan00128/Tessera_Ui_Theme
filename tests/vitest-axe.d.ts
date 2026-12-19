import type { AxeMatchers } from 'vitest-axe/matchers';

declare module 'vitest' {
  interface Assertion<_T = unknown> extends AxeMatchers {
    toHaveNoViolations: AxeMatchers['toHaveNoViolations'];
  }
  interface AsymmetricMatchersContaining extends AxeMatchers {
    toHaveNoViolations: AxeMatchers['toHaveNoViolations'];
  }
}
