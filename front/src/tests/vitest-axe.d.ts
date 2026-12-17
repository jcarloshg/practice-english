import type { AxeMatchers } from 'vitest-axe/matchers'

declare module 'vitest' {
  // oxlint-disable-next-line no-explicit-any, no-empty-object-type
  interface Assertion<T = any> extends AxeMatchers {}
  // oxlint-disable-next-line no-empty-object-type
  interface AsymmetricMatchersContaining extends AxeMatchers {}
}
