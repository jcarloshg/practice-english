import { fail, ok, type Result } from './result'

// Dot is the only decimal separator (FR-016); no sign, exponent or spaces.
const NON_NEGATIVE = /^\d+(\.\d+)?$/

export function parseNonNegative(raw: unknown): Result<number, 'not-a-number'> {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw >= 0 ? ok(raw) : fail('not-a-number')
  }
  if (typeof raw === 'string' && NON_NEGATIVE.test(raw)) {
    return ok(Number(raw))
  }
  return fail('not-a-number')
}
