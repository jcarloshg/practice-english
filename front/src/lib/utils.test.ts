import { expect, test } from 'vitest'
import { cn } from './utils'

test('the last Learnly text color wins over an earlier one', () => {
  // Arrange / Act / Assert
  expect(cn('text-muted', 'text-heading')).toBe('text-heading')
})

test('a text size and a Learnly text color are kept together', () => {
  expect(cn('text-sm', 'text-heading')).toBe('text-sm text-heading')
})

test('a later Learnly background replaces an earlier one and falsy values are dropped', () => {
  expect(cn('bg-surface', undefined, 'bg-tint-info')).toBe('bg-tint-info')
})
