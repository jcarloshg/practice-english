import { expect, test } from 'vitest'
import { axisTicks } from '../../../adapters/ui/axisTicks'

test('labels the whole scale, from 0 to n, with few round numbers', () => {
  // Arrange / Act / Assert
  expect(axisTicks(4)).toEqual([0, 1, 2, 3, 4])
  expect(axisTicks(100)).toEqual([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100])
  expect(axisTicks(103)).toEqual([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 103])
  expect(axisTicks(1000)).toEqual([0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000])
})
