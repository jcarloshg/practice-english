import type { Audio } from './audio'
import { fail, ok, type Result } from './result'
import type { PracticeSettings } from './practice-settings'
import type { Range } from './range'

export type SessionState = 'idle' | 'playing' | 'waiting' | 'paused'

export interface PracticeSession {
  readonly audio: Audio
  readonly range: Range
  readonly settings: PracticeSettings
  readonly state: SessionState
  /** Repetitions of the range completed in the current cycle (0..tra). */
  readonly repetition: number
  /** Seconds into the audio; where playback resumes. */
  readonly position: number
  /** State to go back to on resume; only set while paused. */
  readonly pausedFrom?: 'playing' | 'waiting'
}

export interface InvalidTransition {
  kind: 'InvalidTransition'
  from: SessionState
  action: string
}

type Transition = Result<PracticeSession, InvalidTransition>

const invalid = (s: PracticeSession, action: string): Transition =>
  fail({ kind: 'InvalidTransition', from: s.state, action })

export function createSession(input: {
  audio: Audio
  range: Range
  settings: PracticeSettings
}): PracticeSession {
  return { ...input, state: 'idle', repetition: 0, position: input.range.start }
}

export function start(s: PracticeSession): Transition {
  if (s.state !== 'idle') return invalid(s, 'start')
  return ok({ ...s, state: 'playing', repetition: 0, position: s.range.start })
}

/** The range reached its end once: next repetition, or wait after TRA repetitions. */
export function repetitionFinished(s: PracticeSession): Transition {
  if (s.state !== 'playing') return invalid(s, 'repetitionFinished')
  const repetition = s.repetition + 1
  if (repetition < s.settings.tra) {
    return ok({ ...s, repetition, position: s.range.start })
  }
  return ok({ ...s, state: 'waiting', repetition, position: s.range.start })
}

export function waitElapsed(s: PracticeSession): Transition {
  if (s.state !== 'waiting') return invalid(s, 'waitElapsed')
  return ok({ ...s, state: 'playing', repetition: 0, position: s.range.start })
}

export function pause(s: PracticeSession, position: number): Transition {
  if (s.state !== 'playing' && s.state !== 'waiting') return invalid(s, 'pause')
  return ok({ ...s, state: 'paused', pausedFrom: s.state, position })
}

// A paused wait goes back to waiting; the full TWS restarts (Q-D2 default).
export function resume(s: PracticeSession): Transition {
  if (s.state !== 'paused' || !s.pausedFrom) return invalid(s, 'resume')
  return ok({ ...s, state: s.pausedFrom, pausedFrom: undefined })
}

/** Live change of TWS, TRA or range while the cycle runs; state, repetition and position are kept. */
export function reconfigure(
  s: PracticeSession,
  changes: { settings: PracticeSettings; range: Range },
): Transition {
  if (s.state !== 'playing' && s.state !== 'waiting') return invalid(s, 'reconfigure')
  return ok({ ...s, settings: changes.settings, range: changes.range })
}
