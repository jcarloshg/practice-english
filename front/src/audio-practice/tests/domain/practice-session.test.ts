import { describe, expect, test } from 'vitest'
import {
  createSession,
  pause,
  reconfigure,
  repetitionFinished,
  resume,
  start,
  waitElapsed,
  type PracticeSession,
} from '../../domain/practice-session'

const audio = { id: 'a', name: 'Once 02', src: '/a.m4a' }
const idleSession = (tra = 2) =>
  createSession({ audio, range: { start: 1, end: 4 }, settings: { tws: 2, tra } })

// Test-only helper: unwraps an expected success.
const value = (r: { ok: boolean; value?: PracticeSession }): PracticeSession => {
  if (!r.ok || !r.value) throw new Error('expected ok transition')
  return r.value
}

describe('PracticeSession', () => {
  test('cycles playing -> waiting -> playing and counts repetitions', () => {
    // Arrange
    const idle = idleSession(2)

    // Act
    const playing = value(start(idle))
    const second = value(repetitionFinished(playing))
    const waiting = value(repetitionFinished(second))
    const again = value(waitElapsed(waiting))

    // Assert
    expect([playing.state, playing.repetition]).toEqual(['playing', 0])
    expect([second.state, second.repetition]).toEqual(['playing', 1])
    expect([waiting.state, waiting.repetition]).toEqual(['waiting', 2])
    expect([again.state, again.repetition, again.position]).toEqual(['playing', 0, 1])
  })

  test('pauses while waiting', () => {
    // Arrange
    const waiting = value(repetitionFinished(value(start(idleSession(1)))))

    // Act
    const paused = value(pause(waiting, 1))

    // Assert
    expect(paused.state).toBe('paused')
    expect(paused.pausedFrom).toBe('waiting')
  })

  test('resumes from the position where it was paused', () => {
    // Arrange
    const paused = value(pause(value(start(idleSession())), 2.7))

    // Act
    const resumed = value(resume(paused))

    // Assert
    expect(resumed.state).toBe('playing')
    expect(resumed.position).toBe(2.7)
    expect(resumed.pausedFrom).toBeUndefined()
  })

  test('resumes a paused wait back to waiting', () => {
    // Arrange
    const waiting = value(repetitionFinished(value(start(idleSession(1)))))
    const paused = value(pause(waiting, 1))

    // Act
    const resumed = value(resume(paused))

    // Assert
    expect(resumed.state).toBe('waiting')
  })

  test('rejects pause when idle', () => {
    // Arrange
    const idle = idleSession()

    // Act
    const result = pause(idle, 0)

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { kind: 'InvalidTransition', from: 'idle', action: 'pause' },
    })
  })

  test('rejects resume when not paused', () => {
    // Arrange
    const playing = value(start(idleSession()))

    // Act
    const result = resume(playing)

    // Assert
    expect(result.ok).toBe(false)
  })
})

describe('reconfigure', () => {
  test('changes settings and range of a playing session and keeps its progress', () => {
    // Arrange
    const playing = value(start(idleSession(3)))

    // Act
    const next = value(reconfigure(playing, { settings: { tws: 9, tra: 5 }, range: { start: 2, end: 8 } }))

    // Assert
    expect(next.state).toBe('playing')
    expect(next.repetition).toBe(0)
    expect(next.settings).toEqual({ tws: 9, tra: 5 })
    expect(next.range).toEqual({ start: 2, end: 8 })
  })

  test('is refused while idle', () => {
    // Act
    const result = reconfigure(idleSession(), { settings: { tws: 1, tra: 1 }, range: { start: 0, end: 1 } })

    // Assert
    expect(result.ok).toBe(false)
  })
})
