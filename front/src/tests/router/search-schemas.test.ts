import { expect, test } from 'vitest'
import { validateListeningSearch, validateWriteSearch } from '../../router/search-schemas'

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

test.each([
  [{ session: '7' }, { session: 7 }],
  [{ session: 12 }, { session: 12 }],
  [{ session: '0' }, {}],
  [{ session: '-3' }, {}],
  [{ session: '2.5' }, {}],
  [{ session: 'abc' }, {}],
  [{ session: '' }, {}],
  [{}, {}],
])('validateWriteSearch(%j) -> %j', (search, expected) => {
  // Arrange / Act
  const result = validateWriteSearch(search)
  // Assert
  expect(result).toEqual(expected)
})
