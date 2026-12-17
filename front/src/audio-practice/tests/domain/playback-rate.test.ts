import { describe, expect, test } from 'vitest'
import { createPlaybackRate } from '../../domain/playback-rate'

describe('createPlaybackRate', () => {
  test.each([0.5, 1, 1.5, 2])('accepts %s', (input) => {
    // Act
    const result = createPlaybackRate(input)

    // Assert
    expect(result).toEqual({ ok: true, value: input })
  })

  test('accepts a number written as text', () => {
    expect(createPlaybackRate('1.3')).toEqual({ ok: true, value: 1.3 })
  })

  test.each([0.4, 2.1, 0, -1, NaN, '', 'fast', undefined])('rejects %s', (input) => {
    // Act
    const result = createPlaybackRate(input)

    // Assert
    expect(result.ok).toBe(false)
  })
})
