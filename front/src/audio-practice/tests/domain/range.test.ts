import { describe, expect, test } from 'vitest'
import { resolveRange } from '../../domain/range'

describe('resolveRange', () => {
  test('uses the entire audio when no range is given', () => {
    // Arrange
    const duration = 30

    // Act
    const result = resolveRange(undefined, duration)

    // Assert
    expect(result).toEqual({ ok: true, value: { start: 0, end: 30 } })
  })

  test('accepts a range inside the audio', () => {
    // Arrange
    const input = { start: '1.5', end: '4' }

    // Act
    const result = resolveRange(input, 30)

    // Assert
    expect(result).toEqual({ ok: true, value: { start: 1.5, end: 4 } })
  })

  test('rejects a range whose end is before its start', () => {
    // Arrange
    const input = { start: 5, end: 2 }

    // Act
    const result = resolveRange(input, 30)

    // Assert
    expect(result).toMatchObject({ ok: false, error: { kind: 'InvalidInput', field: 'range' } })
  })

  test('rejects a range that ends past the audio length', () => {
    // Arrange
    const input = { start: 5, end: 31 }

    // Act
    const result = resolveRange(input, 30)

    // Assert
    expect(result).toMatchObject({ ok: false, error: { field: 'end' } })
  })

  test('rejects a negative start', () => {
    // Arrange
    const input = { start: -1, end: 4 }

    // Act
    const result = resolveRange(input, 30)

    // Assert
    expect(result).toMatchObject({ ok: false, error: { field: 'start' } })
  })

  test('rejects a range with only one bound', () => {
    // Arrange
    const input = { start: 2 }

    // Act
    const result = resolveRange(input, 30)

    // Assert
    expect(result).toMatchObject({ ok: false, error: { field: 'range' } })
  })
})
