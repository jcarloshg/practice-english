// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { createWrapper } from '../../../../tests/query-test-utils'
import { homeKeys } from '../../../adapters/query/home-keys'
import { useAudiosByWord } from '../../../adapters/query/use-audios-by-word'
import { useTopWords } from '../../../adapters/query/use-top-words'
import { fail, ok } from '../../../domain/result'
import type { HomeUseCases } from '../../../ports/inbound/use-cases'

const useCases = (over: Partial<HomeUseCases> = {}): HomeUseCases => ({
  getTopWords: { execute: async () => ok([{ word: 'hello', clicks: 2 }]) },
  listAudiosByWord: { execute: async () => ok([{ id: '1', name: 'Once 01' }]) },
  ...over,
})

test('keys are stable per word', () => {
  // Arrange / Act
  const a = homeKeys.audiosByWord('hello')
  const b = homeKeys.audiosByWord('hello')
  // Assert
  expect(a).toEqual(b)
  expect(a).not.toEqual(homeKeys.audiosByWord('world'))
})

test('useTopWords returns the ranked words', async () => {
  // Arrange
  const wrapper = createWrapper({ home: useCases() })
  // Act
  const { result } = renderHook(() => useTopWords(), { wrapper })
  // Assert
  await waitFor(() => expect(result.current.data).toEqual([{ word: 'hello', clicks: 2 }]))
})

test('useTopWords exposes the use case error', async () => {
  // Arrange
  const error = { kind: 'TopWordsFailed', message: 'down' }
  const wrapper = createWrapper({ home: useCases({ getTopWords: { execute: async () => fail(error as never) } }) })
  // Act
  const { result } = renderHook(() => useTopWords(), { wrapper })
  // Assert
  await waitFor(() => expect(result.current.error).toEqual(error))
})

test('useAudiosByWord does not fetch until a word is selected', () => {
  // Arrange
  const execute = vi.fn()
  const wrapper = createWrapper({ home: useCases({ listAudiosByWord: { execute } }) })
  // Act
  renderHook(() => useAudiosByWord(undefined), { wrapper })
  // Assert
  expect(execute).not.toHaveBeenCalled()
})

test('a later selection replaces an earlier one', async () => {
  // Arrange
  const execute = vi.fn(async (word: string) => ok([{ id: word, name: word }]))
  const wrapper = createWrapper({ home: useCases({ listAudiosByWord: { execute } }) })
  const { result, rerender } = renderHook(({ word }) => useAudiosByWord(word), { wrapper, initialProps: { word: 'a' } })
  // Act
  rerender({ word: 'b' })
  // Assert
  await waitFor(() => expect(result.current.data).toEqual([{ id: 'b', name: 'b' }]))
})
