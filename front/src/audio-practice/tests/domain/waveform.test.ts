import { expect, test } from 'vitest'
import { reducePeaks } from '../../domain/waveform'

test('gives one normalized peak per bucket', () => {
  // Arrange
  const samples = [0.1, -0.2, 0.5, -1, 0.25, 0.05, 0, 0]

  // Act
  const peaks = reducePeaks(samples, 4)

  // Assert
  expect(peaks).toEqual([0.2, 1, 0.25, 0])
})

test('gives zeros for silence without NaN', () => {
  // Arrange
  const samples = new Float32Array(100)

  // Act
  const peaks = reducePeaks(samples, 10)

  // Assert
  expect(peaks).toEqual(new Array(10).fill(0))
})
