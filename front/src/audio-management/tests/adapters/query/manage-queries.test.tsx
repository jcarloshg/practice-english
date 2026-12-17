// @vitest-environment jsdom
import { QueryClient } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { createTestQueryClient, createWrapper } from '../../../../tests/query-test-utils'
import { homeKeys } from '../../../../home/adapters/query/home-keys'
import { practiceKeys } from '../../../../audio-practice/adapters/query/practice-keys'
import { manageKeys } from '../../../adapters/query/manage-keys'
import { useCreateAudio } from '../../../adapters/query/use-create-audio'
import { useDeleteAudio } from '../../../adapters/query/use-delete-audio'
import { useManagedAudios } from '../../../adapters/query/use-managed-audios'
import { useUpdateAudio } from '../../../adapters/query/use-update-audio'
import { unavailable } from '../../../domain/errors'
import { fail, ok } from '../../../domain/result'
import type { AudioManagementUseCases } from '../../../ports/inbound/use-cases'

const audio = { id: '1', name: 'A', script: 's' }
const useCases = (over: Partial<AudioManagementUseCases> = {}): AudioManagementUseCases => ({
  list: { execute: async () => ok([audio]) },
  create: { execute: async () => ok(audio) },
  update: { execute: async () => ok(audio) },
  remove: { execute: async () => ok(undefined) },
  ...over,
})

function seeded(): QueryClient {
  const client = createTestQueryClient()
  for (const key of [manageKeys.list(), practiceKeys.audios(), practiceKeys.audio('1'), practiceKeys.waveform('1'), homeKeys.words()])
    client.setQueryData(key, [])
  return client
}
const stale = (client: QueryClient, key: readonly unknown[]) => client.getQueryState(key)?.isInvalidated

test('keys are stable', () => {
  expect(manageKeys.list()).toEqual(manageKeys.list())
})

test('useManagedAudios returns the list', async () => {
  const { result } = renderHook(() => useManagedAudios(), { wrapper: createWrapper({ audioManagement: useCases() }) })
  await waitFor(() => expect(result.current.data).toEqual([audio]))
})

test('create invalidates manage, catalog and home keys', async () => {
  // Arrange
  const client = seeded()
  const { result } = renderHook(() => useCreateAudio(), { wrapper: createWrapper({ audioManagement: useCases() }, client) })
  // Act
  await act(() => result.current.mutateAsync({ title: 'A', file: new File([], 'a.mp3'), script: '' }))
  // Assert
  expect(stale(client, manageKeys.list())).toBe(true)
  expect(stale(client, practiceKeys.audios())).toBe(true)
  expect(stale(client, homeKeys.words())).toBe(true)
})

test('update and delete also invalidate the audio and its waveform', async () => {
  // Arrange
  const client = seeded()
  const wrapper = createWrapper({ audioManagement: useCases() }, client)
  const { result } = renderHook(() => ({ update: useUpdateAudio(), remove: useDeleteAudio() }), { wrapper })
  // Act
  await act(() => result.current.update.mutateAsync({ id: '1', script: 'x' }))
  // Assert
  expect(stale(client, practiceKeys.audio('1'))).toBe(true)
  expect(stale(client, practiceKeys.waveform('1'))).toBe(true)
  // Act
  client.setQueryData(manageKeys.list(), [])
  await act(() => result.current.remove.mutateAsync('1'))
  // Assert
  expect(stale(client, manageKeys.list())).toBe(true)
})

test('a failed write does not invalidate and exposes the error', async () => {
  // Arrange
  const client = seeded()
  const remove = vi.fn(async () => fail(unavailable()))
  const wrapper = createWrapper({ audioManagement: useCases({ remove: { execute: remove } }) }, client)
  const { result } = renderHook(() => useDeleteAudio(), { wrapper })
  // Act
  await act(() => result.current.mutateAsync('1').catch(() => {}))
  // Assert
  await waitFor(() => expect(result.current.error).toEqual(unavailable()))
  expect(stale(client, manageKeys.list())).toBeFalsy()
})
