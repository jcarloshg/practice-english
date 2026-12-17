import type { Result } from '../audio-practice/domain/result'

/** Gives Query a plain value or a thrown error; the use case's `Result` stays the source of truth. */
export function unwrap<T, E>(result: Result<T, E>): T {
  if (result.ok) return result.value
  throw result.error
}
