import { invalidInput, type InvalidInput } from './invalid-input'
import { parseNonNegative } from './non-negative-number'
import { fail, ok, type Result } from './result'

export interface PracticeSettings {
  /** Wait time between cycles, in seconds. */
  tws: number
  /** Number of repetitions of the range per cycle. */
  tra: number
}

// Zero and empty are rejected until Q-D1 is answered.
export function createPracticeSettings(input: {
  tws: unknown
  tra: unknown
}): Result<PracticeSettings, InvalidInput> {
  const tws = parseNonNegative(input.tws)
  if (!tws.ok || tws.value === 0) {
    return fail(invalidInput('tws', 'TWS must be a number greater than 0, using a dot for decimals'))
  }
  const tra = parseNonNegative(input.tra)
  if (!tra.ok || tra.value === 0) {
    return fail(invalidInput('tra', 'TRA must be a number greater than 0, using a dot for decimals'))
  }
  return ok({ tws: tws.value, tra: tra.value })
}
