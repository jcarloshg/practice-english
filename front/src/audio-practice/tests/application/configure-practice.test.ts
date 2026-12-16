import { describe, expect, test } from 'vitest'
import { ConfigurePractice } from '../../application/configure-practice'

const audio = { id: '1', name: 'Once 02', src: '/once.m4a', duration: 30 }

describe('ConfigurePractice', () => {
  test('returns settings and the entire audio as range when no range is given', () => {
    // Arrange
    const useCase = new ConfigurePractice()

    // Act
    const result = useCase.execute({ audio, tws: '2', tra: '3' })

    // Assert
    expect(result).toEqual({
      ok: true,
      value: { settings: { tws: 2, tra: 3 }, range: { start: 0, end: 30 } },
    })
  })

  test('returns the selected range', () => {
    // Arrange
    const useCase = new ConfigurePractice()

    // Act
    const result = useCase.execute({ audio, tws: 2, tra: 3, start: '1', end: '4' })

    // Assert
    expect(result).toMatchObject({ ok: true, value: { range: { start: 1, end: 4 } } })
  })

  test('rejects invalid settings', () => {
    // Arrange
    const useCase = new ConfigurePractice()

    // Act
    const result = useCase.execute({ audio, tws: -1, tra: 3 })

    // Assert
    expect(result).toMatchObject({ ok: false, error: { kind: 'InvalidInput', field: 'tws' } })
  })

  test('rejects an invalid range', () => {
    // Arrange
    const useCase = new ConfigurePractice()

    // Act
    const result = useCase.execute({ audio, tws: 2, tra: 3, start: 5, end: 2 })

    // Assert
    expect(result).toMatchObject({ ok: false, error: { field: 'range' } })
  })

  test('rejects configuring before the audio has a duration', () => {
    // Arrange
    const useCase = new ConfigurePractice()

    // Act
    const result = useCase.execute({ audio: { ...audio, duration: undefined }, tws: 2, tra: 3 })

    // Assert
    expect(result).toMatchObject({ ok: false, error: { field: 'range' } })
  })
})
