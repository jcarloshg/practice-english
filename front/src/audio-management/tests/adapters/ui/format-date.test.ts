import { expect, test } from 'vitest'
import { formatDateTime } from '../../../adapters/ui/format-date'

test('formats an ISO date in a readable way', () => {
  expect(formatDateTime('2026-12-17T10:30:00+00:00', 'en-US')).toContain('2026')
})

test('says Unknown when the date is missing or invalid', () => {
  expect(formatDateTime(undefined)).toBe('Unknown')
  expect(formatDateTime('not a date')).toBe('Unknown')
})
