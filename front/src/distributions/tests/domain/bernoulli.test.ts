import { expect, test } from 'vitest'
import { bernoulli, noTrials, runTrials } from '../../domain/bernoulli'

test('gives the probabilities, mean and variance', () => {
  // Arrange / Act
  const result = bernoulli(0.25)
  // Assert
  expect(result).toEqual({ failure: 0.75, success: 0.25, mean: 0.25, median: 0, variance: 0.1875, std: Math.sqrt(0.1875) })
})

test('accumulates successes and keeps the last outcome', () => {
  // Arrange
  const values = [0.1, 0.9]
  // Act
  const result = runTrials({ total: 1, successes: 1, last: 1, history: [{ outcome: 1, draw: 0.2 }] }, 0.5, 2, () => values.shift()!)
  // Assert
  expect(result).toEqual({ total: 3, successes: 2, last: 0, history: [{ outcome: 1, draw: 0.2 }, { outcome: 1, draw: 0.1 }, { outcome: 0, draw: 0.9 }] })
})

test('never succeeds at p = 0 and always succeeds at p = 1', () => {
  expect(runTrials(noTrials, 0, 5, () => 0).successes).toBe(0)
  expect(runTrials(noTrials, 1, 5, () => 0.999).successes).toBe(5)
})
