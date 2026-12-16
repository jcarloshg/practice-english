import { invalidInput, type InvalidInput } from './invalid-input'
import { parseNonNegative } from './non-negative-number'
import { fail, ok, type Result } from './result'

export interface Range {
  start: number
  end: number
}

/** No range selected: the entire audio (FR-007). */
export const wholeAudio = (duration: number): Range => ({ start: 0, end: duration })

// End before start, equal to start, or past the duration are rejected until Q-D1 is answered.
export function resolveRange(
  input: { start?: unknown; end?: unknown } | undefined,
  duration: number,
): Result<Range, InvalidInput> {
  const hasStart = input?.start !== undefined && input.start !== ''
  const hasEnd = input?.end !== undefined && input.end !== ''
  if (!hasStart && !hasEnd) return ok(wholeAudio(duration))
  if (!hasStart || !hasEnd) {
    return fail(invalidInput('range', 'Set both start and end, or leave both empty'))
  }

  const start = parseNonNegative(input?.start)
  if (!start.ok) return fail(invalidInput('start', 'Start must be a non-negative number, using a dot for decimals'))
  const end = parseNonNegative(input?.end)
  if (!end.ok) return fail(invalidInput('end', 'End must be a non-negative number, using a dot for decimals'))

  if (end.value <= start.value) return fail(invalidInput('range', 'End must be after start'))
  if (end.value > duration) return fail(invalidInput('end', 'End is past the audio length'))
  return ok({ start: start.value, end: end.value })
}
