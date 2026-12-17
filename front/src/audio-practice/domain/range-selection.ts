import { resolveRange, type Range } from './range'

/** Smallest selectable range, in seconds. Also the rounding step of dragged times. */
export const MIN_GAP = 0.1

export type Handle = 'start' | 'end'

export const roundTime = (time: number) => Math.round(time * 10) / 10

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/** Time shown to the user, e.g. "2.5 s". */
export const formatTime = (time: number) => `${time.toFixed(1)} s`

/** Range made by dragging from `anchor` to `current`. Undefined while both points are the same. */
export function dragRange(anchor: number, current: number, duration: number): Range | undefined {
  const a = roundTime(clamp(anchor, 0, duration))
  const b = roundTime(clamp(current, 0, duration))
  if (a === b) return undefined
  return { start: Math.min(a, b), end: Math.max(a, b) }
}

/** Moves one handle to `time`; it never crosses the other handle or leaves the audio. */
export function moveHandle(range: Range, handle: Handle, time: number, duration: number): Range {
  if (handle === 'start') {
    return { start: roundTime(clamp(time, 0, range.end - MIN_GAP)), end: range.end }
  }
  return { start: range.start, end: roundTime(clamp(time, range.start + MIN_GAP, duration)) }
}

export const nudgeHandle = (range: Range, handle: Handle, delta: number, duration: number): Range =>
  moveHandle(range, handle, range[handle] + delta, duration)

/** The range typed in the form, or undefined when there is no valid one (nothing to draw). */
export function selectionFromValues(start: string, end: string, duration: number): Range | undefined {
  if (start === '' || end === '') return undefined
  const result = resolveRange({ start, end }, duration)
  return result.ok ? result.value : undefined
}
