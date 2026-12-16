import { describe, expect, test } from 'vitest'
import { createPracticeSettings } from '../../domain/practice-settings'

describe('createPracticeSettings', () => {
  test('rejects a negative TWS', () => {
    // Arrange
    const input = { tws: -1, tra: 2 }

    // Act
    const result = createPracticeSettings(input)

    // Assert
    expect(result).toMatchObject({ ok: false, error: { kind: 'InvalidInput', field: 'tws' } })
  })

  test('rejects a non-numeric TWS', () => {
    // Arrange
    const input = { tws: 'abc', tra: 2 }

    // Act
    const result = createPracticeSettings(input)

    // Assert
    expect(result).toMatchObject({ ok: false, error: { field: 'tws' } })
  })

  test('rejects a comma as decimal separator', () => {
    // Arrange
    const input = { tws: '2,5', tra: 2 }

    // Act
    const result = createPracticeSettings(input)

    // Assert
    expect(result).toMatchObject({ ok: false, error: { field: 'tws' } })
  })

  test('accepts a dot-decimal TWS', () => {
    // Arrange
    const input = { tws: '2.5', tra: '3' }

    // Act
    const result = createPracticeSettings(input)

    // Assert
    expect(result).toEqual({ ok: true, value: { tws: 2.5, tra: 3 } })
  })

  test('rejects a negative TRA', () => {
    // Arrange
    const input = { tws: 2, tra: -3 }

    // Act
    const result = createPracticeSettings(input)

    // Assert
    expect(result).toMatchObject({ ok: false, error: { field: 'tra' } })
  })

  test.each([[''], [0], ['0']])('rejects zero or empty TRA (%j)', (tra) => {
    // Arrange
    const input = { tws: 2, tra }

    // Act
    const result = createPracticeSettings(input)

    // Assert
    expect(result).toMatchObject({ ok: false, error: { field: 'tra' } })
  })
})
