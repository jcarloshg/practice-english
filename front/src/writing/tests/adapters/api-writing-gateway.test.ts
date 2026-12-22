import { expect, test, vi } from 'vitest'
import { ApiWritingGateway } from '../../adapters/api-writing-gateway'

const apiConversation = {
  id: 7,
  grammar: 'future',
  created_at: 't',
  sentences: [
    {
      id: 12,
      text: 'Iré mañana.',
      passed: false,
      attempts: [{ id: 3, answer: 'I go', score: 50, feedback: 'Use will.', right_answer: 'I will go.', passed: false, created_at: 't' }],
    },
  ],
}

function gatewayReplying(status: number, body: unknown) {
  const fetchJson = vi.fn(async (_url: string, _init?: RequestInit) => ({ ok: status < 400, status, json: async () => body }))
  return { gateway: new ApiWritingGateway('http://api.test/', fetchJson), fetchJson }
}

test('sends the right method, path and body for each call', async () => {
  // Arrange
  const { gateway, fetchJson } = gatewayReplying(201, apiConversation)
  // Act
  await gateway.startPractice('future')
  await gateway.newSentence(7)
  await gateway.submitAttempt(12, 'I will go')
  await gateway.getConversation(7)
  await gateway.getLatestConversation()
  // Assert
  const calls = fetchJson.mock.calls.map(([url, init]) => [init?.method, url, init?.body])
  expect(calls).toEqual([
    ['POST', 'http://api.test/write/sessions', '{"grammar":"future"}'],
    ['POST', 'http://api.test/write/sessions/7/sentences', undefined],
    ['POST', 'http://api.test/write/sentences/12/attempts', '{"answer":"I will go"}'],
    ['GET', 'http://api.test/write/sessions/7', undefined],
    ['GET', 'http://api.test/write/sessions/latest', undefined],
  ])
})

test('maps the API conversation to the domain shape', async () => {
  // Arrange
  const { gateway } = gatewayReplying(200, apiConversation)
  // Act
  const conversation = await gateway.getConversation(7)
  // Assert
  expect(conversation).toEqual({
    id: 7,
    grammar: 'future',
    sentences: [
      {
        id: 12,
        text: 'Iré mañana.',
        passed: false,
        status: 'pending',
        model: null,
        attempts: [{ id: 3, answer: 'I go', score: 50, feedback: 'Use will.', rightAnswer: 'I will go.', passed: false }],
      },
    ],
  })
})

test.each([
  [503, 'model_unavailable', 'model-unavailable'],
  [504, 'model_timeout', 'timeout'],
  [502, 'invalid_model_reply', 'bad-reply'],
  [404, 'not_found', 'not-found'],
])('maps status %i / %s to the %s error with a plain message and the session id', async (status, code, kind) => {
  // Arrange
  const { gateway } = gatewayReplying(status, { code, message: 'RAW SERVER TEXT', session_id: 7 })
  // Act
  const error = await gateway.startPractice('future').catch((e) => e)
  // Assert
  expect(error.kind).toBe(kind)
  expect(error.sessionId).toBe(7)
  expect(error.message).not.toContain('RAW')
})

test('keeps the API message for validation errors', async () => {
  // Arrange
  const { gateway } = gatewayReplying(422, { code: 'validation_error', message: 'Grammar is required' })
  // Act
  const error = await gateway.startPractice('x').catch((e) => e)
  // Assert
  expect(error).toEqual({ kind: 'validation', message: 'Grammar is required' })
})

test('a network failure or an unreadable error body becomes a network error', async () => {
  // Arrange
  const offline = new ApiWritingGateway('http://api.test', async () => Promise.reject(new TypeError('Failed to fetch')))
  const garbage = new ApiWritingGateway('http://api.test', async () => ({ ok: false, status: 500, json: async () => Promise.reject(new Error('x')) }))
  // Act / Assert
  expect(await offline.getConversation(1).catch((e) => e.kind)).toBe('network')
  expect(await garbage.getConversation(1).catch((e) => e.kind)).toBe('network')
})

test('the latest conversation is null when the API has no session yet', async () => {
  // Arrange
  const { gateway } = gatewayReplying(404, { code: 'not_found', message: 'x' })
  // Act / Assert
  expect(await gateway.getLatestConversation()).toBeNull()
})

test('lists the practiced sentences and maps the row fields', async () => {
  // Arrange
  const { gateway, fetchJson } = gatewayReplying(200, [
    { id: 3, session_id: 7, text: 'Hola', grammar: 'future', status: 'passed', best_score: 93, attempts_count: 2, model: 'llama3.2:3b', created_at: '2026-12-17T10:00:00Z' },
  ])
  // Act
  const rows = await gateway.listSentences()
  // Assert
  expect(fetchJson.mock.calls[0][0]).toBe('http://api.test/write/sentences')
  expect(rows).toEqual([
    { id: 3, sessionId: 7, text: 'Hola', grammar: 'future', status: 'passed', bestScore: 93, attemptsCount: 2, model: 'llama3.2:3b', createdAt: '2026-12-17T10:00:00Z' },
  ])
})

test('listing sentences rejects with a plain error when the API fails', async () => {
  // Arrange
  const { gateway } = gatewayReplying(500, {})
  // Act / Assert
  await expect(gateway.listSentences()).rejects.toMatchObject({ kind: 'network' })
})

test('an attempt without a right answer maps to null', async () => {
  // Arrange
  const { gateway } = gatewayReplying(201, { id: 5, answer: 'a', score: 10, feedback: 'f', passed: false, created_at: 't' })
  // Act
  const attempt = await gateway.submitAttempt(1, 'a')
  // Assert
  expect(attempt.rightAnswer).toBeNull()
})

test('sends the chosen model with the three calls that use it', async () => {
  // Arrange
  const { gateway, fetchJson } = gatewayReplying(201, apiConversation)
  // Act
  await gateway.startPractice('future', 'm')
  await gateway.newSentence(7, 'm')
  await gateway.submitAttempt(12, 'I will go', 'm')
  // Assert
  expect(fetchJson.mock.calls.map(([, init]) => init?.body)).toEqual([
    '{"grammar":"future","model":"m"}',
    '{"model":"m"}',
    '{"answer":"I will go","model":"m"}',
  ])
})

test('maps the list of models', async () => {
  // Arrange
  const { gateway, fetchJson } = gatewayReplying(200, { models: ['a'], default: null })
  // Act
  const catalog = await gateway.listModels()
  // Assert
  expect(catalog).toEqual({ models: ['a'], defaultModel: null })
  expect(fetchJson.mock.calls[0][0]).toBe('http://api.test/write/models')
})

test('maps a rejected model to its own kind', async () => {
  // Arrange
  const { gateway } = gatewayReplying(422, { code: 'model_not_available', message: 'x' })
  // Act / Assert
  await expect(gateway.submitAttempt(1, 'a', 'gone')).rejects.toMatchObject({ kind: 'model-not-enabled' })
})
