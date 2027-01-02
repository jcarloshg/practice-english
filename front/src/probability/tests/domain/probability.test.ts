import { expect, test } from 'vitest'
import { complement, conditional, independent, intersection, mutuallyExclusive, probability, union } from '../../domain/probability'

const even = [2, 4, 6]
const high = [5, 6]

test('finds the complement, union and intersection', () => {
  // Arrange / Act
  const results = [complement(even), union(even, high), intersection(even, high)]
  // Assert
  expect(results).toEqual([[1, 3, 5], [2, 4, 5, 6], [6]])
  expect(probability(even)).toBe(0.5)
})

test('tells whether two events are mutually exclusive', () => {
  // Arrange / Act / Assert
  expect(mutuallyExclusive([2], [5])).toBe(true)
  expect(mutuallyExclusive(even, high)).toBe(false)
})

test('finds the conditional probability, and none when B cannot happen', () => {
  // Arrange / Act / Assert
  expect(conditional([6], even)).toBeCloseTo(1 / 3)
  expect(conditional(even, [])).toBeUndefined()
})

test('tells whether two events are independent', () => {
  // Arrange / Act / Assert
  expect(independent(even, high)).toBe(true)
  expect(independent([1], [2])).toBe(false)
  expect(independent(even, [])).toBe(true)
})
