import { expect, test } from 'vitest'
import { cn } from './utils'

test('the last text color wins over an earlier one', () => {
  expect(cn('text-foreground', 'text-muted-foreground')).toBe('text-muted-foreground')
})

test('a text size and a text color are kept together', () => {
  expect(cn('text-sm', 'text-primary')).toBe('text-sm text-primary')
})

test('a later background replaces an earlier one and falsy values are dropped', () => {
  expect(cn('bg-card', undefined, false, 'bg-muted')).toBe('bg-muted')
})
