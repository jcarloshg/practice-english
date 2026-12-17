import { describe, expect, test } from 'vitest'
import { currentSentence, filterSentences, modelsOf, noFilters, type SentenceSummary, isPassed, pointsToPass, validateAnswer, validateGrammar } from '../../domain/writing'

test('isPassed is true at 90 and false at 89', () => {
  // Arrange / Act / Assert
  expect(isPassed({ score: 90 })).toBe(true)
  expect(isPassed({ score: 89 })).toBe(false)
})

test('pointsToPass says how far the score is from 90 and never goes below zero', () => {
  expect([pointsToPass(62), pointsToPass(90), pointsToPass(100)]).toEqual([28, 0, 0])
})

test('validators trim the text and accept the limits', () => {
  // Arrange
  const grammar = validateGrammar('  present perfect ')
  const longest = validateAnswer('x'.repeat(500))
  // Assert
  expect(grammar).toEqual({ ok: true, value: 'present perfect' })
  expect(longest.ok).toBe(true)
})

test.each([
  ['grammar is empty', validateGrammar('   ')],
  ['grammar has 201 characters', validateGrammar('x'.repeat(201))],
  ['answer is empty', validateAnswer('')],
  ['answer has 501 characters', validateAnswer('x'.repeat(501))],
])('rejects when the %s', (_name, result) => {
  // Assert
  expect(result.ok).toBe(false)
  if (!result.ok) expect(result.error.kind).toBe('validation')
})

test('the current sentence is the newest one, or none', () => {
  // Arrange
  const sentence = (id: number) => ({ id, text: 't', passed: false, attempts: [] })
  // Act / Assert
  expect(currentSentence({ id: 1, grammar: 'g', sentences: [sentence(1), sentence(2)] })?.id).toBe(2)
  expect(currentSentence({ id: 1, grammar: 'g', sentences: [] })).toBeUndefined()
})

describe('filterSentences', () => {
  const item = (id: number, text: string, status: 'passed' | 'pending', model: string | null): SentenceSummary => ({
    id, sessionId: id, text, grammar: 'past simple', status, bestScore: null, attemptsCount: 0, model, createdAt: '2026-01-01T00:00:00Z',
  })
  const list = [item(1, 'Ayer comí pasta.', 'pending', 'llama3.2:3b'), item(2, 'He vivido aquí.', 'passed', null)]

  test('no filters keeps everything', () => {
    expect(filterSentences(list, noFilters)).toHaveLength(2)
  })
  test('the text matches the sentence ignoring case and outer spaces', () => {
    expect(filterSentences(list, { ...noFilters, query: ' VIVIDO ' }).map((s) => s.id)).toEqual([2])
  })
  test('the text also matches the grammar', () => {
    expect(filterSentences(list, { ...noFilters, query: 'PAST' })).toHaveLength(2)
  })
  test('status and model combine', () => {
    expect(filterSentences(list, { ...noFilters, status: 'passed', model: 'Unknown model' }).map((s) => s.id)).toEqual([2])
    expect(filterSentences(list, { ...noFilters, status: 'passed', model: 'llama3.2:3b' })).toEqual([])
  })
  test('the models come from the list, sorted', () => {
    expect(modelsOf(list)).toEqual(['Unknown model', 'llama3.2:3b'])
  })
})
