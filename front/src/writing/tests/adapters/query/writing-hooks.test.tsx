// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { createTestQueryClient, createWrapper } from '../../../../tests/query-test-utils'
import { useConversation } from '../../../adapters/query/use-conversation'
import { useSentences } from '../../../adapters/query/use-sentences'
import { useNewSentence } from '../../../adapters/query/use-new-sentence'
import { useStartPractice } from '../../../adapters/query/use-start-practice'
import { useSubmitAttempt } from '../../../adapters/query/use-submit-attempt'
import { writeKeys } from '../../../adapters/query/writing-keys'
import { writingError } from '../../../domain/errors'
import { fail, ok } from '../../../domain/result'
import type { Conversation, SentenceSummary } from '../../../domain/writing'
import type { WritingUseCases } from '../../../ports/inbound/use-cases'

const conversation: Conversation = { id: 7, grammar: 'future', sentences: [] }
const summary: SentenceSummary = { id: 1, sessionId: 7, text: 'Hola', grammar: 'future', status: 'pending', bestScore: null, attemptsCount: 0, model: null, createdAt: 't' }
const attempt = { id: 1, answer: 'a', score: 50, feedback: 'f', rightAnswer: null, passed: false }

function useCases(over: Partial<WritingUseCases> = {}): WritingUseCases {
  return {
    listModels: { execute: vi.fn(async () => ok({ models: ['m'], defaultModel: 'm' })) },
    getPreferredModel: { execute: vi.fn(() => undefined) },
    savePreferredModel: { execute: vi.fn() },
    startPractice: { execute: vi.fn(async () => ok(conversation)) },
    newSentence: { execute: vi.fn(async () => ok(conversation)) },
    submitAttempt: { execute: vi.fn(async () => ok(attempt)) },
    getConversation: { execute: vi.fn(async () => ok(conversation)) },
    getLatestConversation: { execute: vi.fn(async () => ok<Conversation | null>(conversation)) },
    listSentences: { execute: vi.fn(async () => ok<SentenceSummary[]>([summary])) },
    ...over,
  }
}
const wrap = (writing: WritingUseCases, client = createTestQueryClient()) => createWrapper({ writing }, client)

test('the conversation query loads the given session', async () => {
  // Arrange
  const writing = useCases()
  // Act
  const { result } = renderHook(() => useConversation(7), { wrapper: wrap(writing) })
  // Assert
  await waitFor(() => expect(result.current.data).toEqual(conversation))
  expect(writing.getConversation.execute).toHaveBeenCalledWith(7)
  expect(writing.getLatestConversation.execute).not.toHaveBeenCalled()
})

test('without a session id the query is a new practice: null data and no request', async () => {
  // Arrange
  const writing = useCases()
  // Act
  const { result } = renderHook(() => useConversation(undefined), { wrapper: wrap(writing) })
  // Assert
  await waitFor(() => expect(result.current.isSuccess).toBe(true))
  expect(result.current.data).toBeNull()
  expect(result.current.isError).toBe(false)
  expect(writing.getLatestConversation.execute).not.toHaveBeenCalled()
  expect(writing.getConversation.execute).not.toHaveBeenCalled()
})

test('an unknown session is an error that is not retried', async () => {
  // Arrange
  const getConversation = vi.fn(async () => fail(writingError('not-found')))
  const writing = useCases({ getConversation: { execute: getConversation } })
  // Act
  const { result } = renderHook(() => useConversation(99), { wrapper: wrap(writing) })
  // Assert
  await waitFor(() => expect(result.current.isError).toBe(true))
  expect(getConversation).toHaveBeenCalledTimes(1)
})

test('keys are stable and differ per session', () => {
  expect(writeKeys.session(1)).toEqual(writeKeys.session(1))
  expect(writeKeys.session(1)).not.toEqual(writeKeys.session(2))
  expect(writeKeys.latest()[0]).toBe('write')
})

test('starting a practice stores the conversation and refreshes the sentences list', async () => {
  // Arrange
  const client = createTestQueryClient()
  const invalidate = vi.spyOn(client, 'invalidateQueries')
  const { result } = renderHook(() => useStartPractice(), { wrapper: wrap(useCases(), client) })
  // Act
  await act(() => result.current.mutateAsync('future'))
  // Assert
  expect(client.getQueryData(writeKeys.session(7))).toEqual(conversation)
  expect(invalidate).toHaveBeenCalledWith({ queryKey: writeKeys.sentences() })
})

test('submitting an attempt refreshes the conversation queries', async () => {
  // Arrange
  const client = createTestQueryClient()
  const invalidate = vi.spyOn(client, 'invalidateQueries')
  const { result } = renderHook(() => useSubmitAttempt(), { wrapper: wrap(useCases(), client) })
  // Act
  await act(() => result.current.mutateAsync({ sentenceId: 1, answer: 'I go' }))
  // Assert
  expect(invalidate).toHaveBeenCalledWith({ queryKey: writeKeys.all })
})

test('a new sentence updates the session cache', async () => {
  // Arrange
  const client = createTestQueryClient()
  const { result } = renderHook(() => useNewSentence(), { wrapper: wrap(useCases(), client) })
  // Act
  await act(() => result.current.mutateAsync(7))
  // Assert
  expect(client.getQueryData(writeKeys.session(7))).toEqual(conversation)
})

test('mutations are not retried and expose the pending state', async () => {
  // Arrange
  let release: (value: ReturnType<typeof fail>) => void = () => {}
  const submit = vi.fn(() => new Promise<ReturnType<typeof fail>>((resolve) => (release = resolve)))
  const writing = useCases({ submitAttempt: { execute: submit as never } })
  const { result } = renderHook(() => useSubmitAttempt(), { wrapper: wrap(writing) })
  // Act
  act(() => result.current.mutate({ sentenceId: 1, answer: 'x' }))
  await waitFor(() => expect(result.current.isPending).toBe(true))
  await act(async () => release(fail(writingError('model-unavailable'))))
  // Assert
  await waitFor(() => expect(result.current.isError).toBe(true))
  expect(submit).toHaveBeenCalledTimes(1)
})

test('the sentences query loads the list and an error is not retried', async () => {
  // Arrange
  const ok1 = useCases()
  const failing = useCases({ listSentences: { execute: vi.fn(async () => fail(writingError('network'))) } })
  // Act
  const good = renderHook(() => useSentences(), { wrapper: wrap(ok1) })
  const bad = renderHook(() => useSentences(), { wrapper: wrap(failing) })
  // Assert
  await waitFor(() => expect(good.result.current.data).toEqual([summary]))
  await waitFor(() => expect(bad.result.current.isError).toBe(true))
  expect(failing.listSentences.execute).toHaveBeenCalledTimes(1)
})

test('submitting an attempt refreshes the sentences list', async () => {
  // Arrange
  const client = createTestQueryClient()
  await client.prefetchQuery({ queryKey: writeKeys.sentences(), queryFn: async () => [summary] })
  const { result } = renderHook(() => useSubmitAttempt(), { wrapper: wrap(useCases(), client) })
  // Act
  await act(() => result.current.mutateAsync({ sentenceId: 1, answer: 'a' }))
  // Assert
  expect(client.getQueryState(writeKeys.sentences())?.isInvalidated).toBe(true)
})
