import { invalidInput, type InvalidInput } from './invalid-input'
import { fail, ok, type Result } from './result'

export const MIN_PLAYBACK_RATE = 0.5
export const MAX_PLAYBACK_RATE = 2
export const PLAYBACK_RATE_STEP = 0.1
export const DEFAULT_PLAYBACK_RATE = 1

/** Playback speed as a multiplier (1 = normal); only values from 0.5 to 2 are allowed. */
export function createPlaybackRate(input: unknown): Result<number, InvalidInput> {
  const value = typeof input === 'string' && input.trim() !== '' ? Number(input) : input
  if (typeof value !== 'number' || !Number.isFinite(value) || value < MIN_PLAYBACK_RATE || value > MAX_PLAYBACK_RATE) {
    return fail(invalidInput('rate', `Speed must be between ${MIN_PLAYBACK_RATE}x and ${MAX_PLAYBACK_RATE}x`))
  }
  return ok(Math.round(value * 100) / 100)
}
