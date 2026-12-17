import { expect, test } from 'vitest'
import { validateListeningSearch } from '../../router/search-schemas'

test.each([
  [{ audio: '3' }, { audio: '3' }],
  [{ audio: 7 }, { audio: '7' }],
  [{ audio: '' }, {}],
  [{ audio: { a: 1 } }, {}],
  [{}, {}],
])('validateListeningSearch(%j) -> %j', (search, expected) => {
  // Arrange / Act
  const result = validateListeningSearch(search)
  // Assert
  expect(result).toEqual(expected)
})
