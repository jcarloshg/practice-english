// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { homeKeys } from '../../../../home/adapters/query/home-keys'
import { createTestQueryClient, createWrapper } from '../../../../tests/query-test-utils'
import { practiceKeys } from '../../../adapters/query/practice-keys'
import { useAudio } from '../../../adapters/query/use-audio'
import { useAudioList } from '../../../adapters/query/use-audio-list'
import { useRegisterWordClick } from '../../../adapters/query/use-register-word-click'
import { useWaveform } from '../../../adapters/query/use-waveform'
import { fail, ok } from '../../../domain/result'
import type { AudioPracticeUseCases } from '../../../ports/inbound/use-cases'

const audio = { id: '1', name: 'Once', src: '/a.mp3' }
const cases = (over: Record<string, unknown> = {}) => ({ audioPractice: { ...over } as unknown as AudioPracticeUseCases })

test('keys are stable per audio', () => {
  expect(practiceKeys.audio('1')).toEqual(practiceKeys.audio('1'))
  expect(practiceKeys.waveform('1')).not.toEqual(practiceKeys.waveform('2'))
})

test('useAudioList returns the catalog', async () => {
  const wrapper = createWrapper(cases({ listAudios: { execute: async () => ok([audio]) } }))
  const { result } = renderHook(() => useAudioList(), { wrapper })
  await waitFor(() => expect(result.current.data).toEqual([audio]))
})

test('an empty catalog is not retried', async () => {
  const execute = vi.fn(async () => fail({ kind: 'NoAudios', message: 'Not audios available' }))
  const wrapper = createWrapper(cases({ listAudios: { execute } }))
  const { result } = renderHook(() => useAudioList(), { wrapper })
  await waitFor(() => expect(result.current.isError).toBe(true))
  expect(execute).toHaveBeenCalledTimes(1)
})

test('a deep-linked audio that does not exist shows its error and is asked once', async () => {
  const error = { kind: 'AudioNotFound', message: 'gone' }
  const execute = vi.fn(async () => fail(error))
  const wrapper = createWrapper(cases({ getAudio: { execute } }))
  const { result } = renderHook(() => useAudio('9'), { wrapper })
  await waitFor(() => expect(result.current.error).toEqual(error))
  expect(execute).toHaveBeenCalledTimes(1)
})

test('useAudio and useWaveform wait for an id or audio', () => {
  const execute = vi.fn()
  const wrapper = createWrapper(cases({ getAudio: { execute }, loadWaveform: { execute } }))
  renderHook(() => [useAudio(undefined), useWaveform(undefined)], { wrapper })
  expect(execute).not.toHaveBeenCalled()
})

test('useWaveform returns the peaks', async () => {
  const wrapper = createWrapper(cases({ loadWaveform: { execute: async () => ok([0.5, 1]) } }))
  const { result } = renderHook(() => useWaveform(audio), { wrapper })
  await waitFor(() => expect(result.current.data).toEqual([0.5, 1]))
})

test('a saved word click refreshes the home ranking', async () => {
  // Arrange
  const client = createTestQueryClient()
  client.setQueryData(homeKeys.words(), [])
  const wrapper = createWrapper(cases({ registerWordClick: { execute: async () => ok(3) } }), client)
  const { result } = renderHook(() => useRegisterWordClick(), { wrapper })
  // Act
  const saved = await act(() => result.current.execute('1', 'hello'))
  // Assert
  expect(saved).toEqual(ok(3))
  expect(client.getQueryState(homeKeys.words())?.isInvalidated).toBe(true)
})

test('a failed word click returns the error and keeps the ranking', async () => {
  // Arrange
  const error = { kind: 'ClickFailed', message: 'nope' }
  const client = createTestQueryClient()
  client.setQueryData(homeKeys.words(), [])
  const wrapper = createWrapper(cases({ registerWordClick: { execute: async () => fail(error) } }), client)
  const { result } = renderHook(() => useRegisterWordClick(), { wrapper })
  // Act
  const outcome = await act(() => result.current.execute('1', 'hello'))
  // Assert
  expect(outcome).toEqual(fail(error))
  expect(client.getQueryState(homeKeys.words())?.isInvalidated).toBeFalsy()
})
