import { expect, test } from 'vitest'
import { grammarOfParts, parseParts, PARTS_OF_SPEECH } from '../../domain/parts-of-speech'

test('the catalog has the nine parts in table order, each with its table data', () => {
  // Arrange / Act
  const keys = PARTS_OF_SPEECH.map((part) => part.key)
  // Assert
  expect(keys).toEqual(['nouns', 'pronouns', 'verbs', 'adjectives', 'adverbs', 'prepositions', 'conjunctions', 'determiners', 'interjections'])
  expect(new Set(keys).size).toBe(9)
  for (const part of PARTS_OF_SPEECH) {
    expect(part.name).not.toBe('')
    expect(part.analogy).not.toBe('')
    expect(part.role).not.toBe('')
    expect(part.examples.length).toBeGreaterThan(0)
  }
})

test('parseParts keeps known keys once, in table order', () => {
  // Arrange / Act
  const result = parseParts('foo,verbs,verbs, nouns')
  // Assert
  expect(result).toEqual(['nouns', 'verbs'])
})

test('parseParts accepts a list and ignores anything else', () => {
  // Arrange / Act / Assert
  expect(parseParts(['adverbs', 3, 'nouns'])).toEqual(['nouns', 'adverbs'])
  expect(parseParts(undefined)).toEqual([])
  expect(parseParts(7)).toEqual([])
})

test('grammarOfParts names the selected parts in table order', () => {
  // Arrange / Act
  const text = grammarOfParts(['verbs', 'nouns'])
  // Assert
  expect(text).toBe('Parts of speech: Nouns, Verbs')
})

test('the grammar of all nine parts fits the 200 character limit', () => {
  // Arrange / Act
  const text = grammarOfParts(PARTS_OF_SPEECH.map((part) => part.key))
  // Assert
  expect(text.length).toBeLessThanOrEqual(200)
})
