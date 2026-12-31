import { expect, test } from 'vitest'
import { binomial, choose, runExperiment } from '../../domain/binomial'

test('gives the probabilities, mean, median and variance', () => {
  // Arrange / Act
  const result = binomial(4, 0.5)
  // Assert
  expect(result.probabilities.map((value) => value.toFixed(4))).toEqual(['0.0625', '0.2500', '0.3750', '0.2500', '0.0625'])
  expect([result.mean, result.median, result.variance, result.std]).toEqual([2, 2, 1, 1])
})

test('stays finite for a large n and handles certain outcomes', () => {
  expect(binomial(1000, 0.5).probabilities.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1)
  expect(binomial(3, 0).probabilities).toEqual([1, 0, 0, 0])
  expect(binomial(3, 1).probabilities).toEqual([0, 0, 0, 1])
  expect(choose(100, 10)).toBe(17310309456440)
})

test('counts the successes of one experiment', () => {
  // Arrange
  const values = [0.1, 0.9, 0.2]
  // Act / Assert
  expect(runExperiment(3, 0.5, () => values.shift()!)).toBe(2)
})
