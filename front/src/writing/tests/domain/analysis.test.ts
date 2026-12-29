import { expect, test } from 'vitest'
import { analyse, scoreStats } from '../../domain/analysis'
import type { SentenceSummary } from '../../domain/writing'

const sentence = (id: number, grammar: string, bestScore: number | null): SentenceSummary => ({
  id, sessionId: id, text: 't', grammar, bestScore, status: (bestScore ?? 0) >= 90 ? 'passed' : 'pending', attemptsCount: 0, model: null, createdAt: '',
})

test('computes the median and the sample standard deviation', () => {
  // Arrange / Act
  const stats = scoreStats([90, 60, 80, 70])
  // Assert
  expect(stats!.median).toBe(75)
  expect(stats!.std).toBeCloseTo(12.91, 2)
  expect(scoreStats([50])).toEqual({ median: 50, std: null })
  expect(scoreStats([])).toBeNull()
})

test('groups answered sentences by grammar, weakest first', () => {
  // Arrange
  const sentences = [sentence(1, 'Past simple', 95), sentence(2, 'past simple ', 91), sentence(3, 'conditionals', 40), sentence(4, 'passive', null)]
  // Act
  const result = analyse(sentences)
  // Assert
  expect(result.total).toBe(4)
  expect(result.passed).toBe(2)
  expect(result.byGrammar.map((g) => [g.grammar, g.median, g.scored])).toEqual([['conditionals', 40, 1], ['Past simple', 93, 2]])
})
