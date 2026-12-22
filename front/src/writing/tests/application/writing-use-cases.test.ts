import { expect, test, vi } from 'vitest'
import { GetConversation } from '../../application/get-conversation'
import { GetLatestConversation } from '../../application/get-latest-conversation'
import { ListSentences } from '../../application/list-sentences'
import { NewSentence } from '../../application/new-sentence'
import { StartPractice } from '../../application/start-practice'
import { SubmitAttempt } from '../../application/submit-attempt'
import { writingError } from '../../domain/errors'
import type { Attempt, Conversation } from '../../domain/writing'
import type { WritingGateway } from '../../ports/outbound/writing-gateway'

const conversation: Conversation = { id: 1, grammar: 'g', sentences: [] }
const attempt: Attempt = { id: 1, answer: 'a', score: 80, feedback: 'f', rightAnswer: null, passed: false }

function fakeGateway(overrides: Partial<WritingGateway> = {}): WritingGateway {
  return {
    listModels: vi.fn(async () => ({ models: ['m'], defaultModel: 'm' })),
    startPractice: vi.fn(async () => conversation),
    newSentence: vi.fn(async () => conversation),
    submitAttempt: vi.fn(async () => attempt),
    getConversation: vi.fn(async () => conversation),
    getLatestConversation: vi.fn(async () => conversation),
    listSentences: vi.fn(async () => []),
    ...overrides,
  }
}

test('start practice returns a validation error without calling the gateway for invalid grammar', async () => {
  // Arrange
  const gateway = fakeGateway()
  // Act
  const result = await new StartPractice(gateway).execute('   ')
  // Assert
  expect(result.ok).toBe(false)
  expect(gateway.startPractice).not.toHaveBeenCalled()
})

test('start practice sends the trimmed grammar to the gateway', async () => {
  // Arrange
  const gateway = fakeGateway()
  // Act
  const result = await new StartPractice(gateway).execute('  future ')
  // Assert
  expect(result).toEqual({ ok: true, value: conversation })
  expect(gateway.startPractice).toHaveBeenCalledWith('future', undefined)
})

test('submit attempt validates the answer and delegates the trimmed text', async () => {
  // Arrange
  const gateway = fakeGateway()
  const useCase = new SubmitAttempt(gateway)
  // Act
  const empty = await useCase.execute(1, '')
  const valid = await useCase.execute(7, ' I go ')
  // Assert
  expect(empty.ok).toBe(false)
  expect(valid).toEqual({ ok: true, value: attempt })
  expect(gateway.submitAttempt).toHaveBeenCalledExactlyOnceWith(7, 'I go', undefined)
})

test('new sentence, get conversation and get latest delegate to the gateway', async () => {
  // Arrange
  const gateway = fakeGateway()
  // Act
  const results = [
    await new NewSentence(gateway).execute(3),
    await new GetConversation(gateway).execute(3),
    await new GetLatestConversation(gateway).execute(),
  ]
  // Assert
  expect(results.every((r) => r.ok)).toBe(true)
  expect(gateway.newSentence).toHaveBeenCalledWith(3, undefined)
  expect(gateway.getConversation).toHaveBeenCalledWith(3)
})

test('a writing error from the gateway is returned as is, keeping the session id', async () => {
  // Arrange
  const error = writingError('model-unavailable', 7)
  const gateway = fakeGateway({ startPractice: async () => Promise.reject(error) })
  // Act
  const result = await new StartPractice(gateway).execute('future')
  // Assert
  expect(result).toEqual({ ok: false, error })
})

test('an unknown failure becomes a plain network error', async () => {
  // Arrange
  const gateway = fakeGateway({ getConversation: async () => Promise.reject(new TypeError('boom')) })
  // Act
  const result = await new GetConversation(gateway).execute(1)
  // Assert
  expect(result.ok).toBe(false)
  if (!result.ok) expect(result.error.kind).toBe('network')
})

test('list sentences returns the rows from the gateway and turns a rejection into an error result', async () => {
  // Arrange
  const rows = [{ id: 1, sessionId: 2, text: 'Hola', grammar: 'g', status: 'passed' as const, bestScore: 95, attemptsCount: 1, model: 'm', createdAt: 't' }]
  const good = fakeGateway({ listSentences: vi.fn(async () => rows) })
  const bad = fakeGateway({ listSentences: vi.fn(async () => Promise.reject(new TypeError('boom'))) })
  // Act
  const ok = await new ListSentences(good).execute()
  const failed = await new ListSentences(bad).execute()
  // Assert
  expect(ok).toEqual({ ok: true, value: rows })
  expect(failed.ok).toBe(false)
})
