import { expect, test } from 'vitest'
import { allCombinations, randomCombination } from '../../domain/combinations'

test('lists every combination once, in order', () => {
  expect(allCombinations(4, 2)).toEqual([[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]])
  expect(allCombinations(3, 0)).toEqual([[]])
  expect(allCombinations(3, 3)).toEqual([[1, 2, 3]])
})

test('draws k different items in increasing order', () => {
  // Arrange
  const values = [0.99, 0]
  // Act / Assert
  expect(randomCombination(4, 2, () => values.shift()!)).toEqual([2, 4])
})
