import { expect, test } from 'vitest'
import { matchesQuery } from '../../domain/managed-audio'

const audio = { id: '12', name: 'At the entrance', script: 'Good Morning, welcome' }

test.each([
  ['', true],
  ['ENTRANCE', true],
  ['12', true],
  ['morning', true],
  ['1', false],
  ['goodbye', false],
])('query "%s" matches: %s', (query, expected) => {
  // Arrange / Act / Assert
  expect(matchesQuery(audio, query)).toBe(expected)
})
