import { expect, test } from 'vitest'
import { allCombinations } from '../../domain/combinations'

test('lists every combination once, in order', () => {
  expect(allCombinations(4, 2)).toEqual([[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]])
  expect(allCombinations(3, 0)).toEqual([[]])
  expect(allCombinations(3, 3)).toEqual([[1, 2, 3]])
})
