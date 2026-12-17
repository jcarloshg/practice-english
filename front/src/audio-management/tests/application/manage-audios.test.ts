import { expect, test } from 'vitest'
import { CreateManagedAudio, DeleteManagedAudio, ListManagedAudios, UpdateManagedAudio } from '../../application/manage-audios'
import { AudioStoreError, type AudioStore } from '../../ports/outbound/audio-store'

const file = new File(['x'], 'a.mp3')
const audio = { id: '1', name: 'A', script: '' }

function store(overrides: Partial<AudioStore> = {}): AudioStore {
  return {
    list: async () => [audio],
    create: async () => audio,
    update: async () => audio,
    remove: async () => {},
    ...overrides,
  }
}
const failing = (reason: AudioStoreError['reason']) => async (): Promise<never> => {
  throw new AudioStoreError(reason)
}

test('lists audios', async () => {
  expect(await new ListManagedAudios(store()).execute()).toEqual({ ok: true, value: [audio] })
})

test('maps store failures to user errors', async () => {
  // Arrange
  const input = { title: 'A', file, script: '' }
  // Act
  const conflict = await new CreateManagedAudio(store({ create: failing('conflict') })).execute(input)
  const invalid = await new CreateManagedAudio(store({ create: failing('invalid') })).execute(input)
  const missing = await new UpdateManagedAudio(store({ update: failing('not-found') })).execute('1', {})
  const down = await new DeleteManagedAudio(store({ remove: failing('unavailable') })).execute('1')
  // Assert
  expect([conflict, invalid, missing, down].map((r) => !r.ok && r.error.kind)).toEqual([
    'AlreadyExists',
    'InvalidInput',
    'NotFound',
    'Unavailable',
  ])
})

test('create rejects a blank title without calling the store and trims the title otherwise', async () => {
  // Arrange
  const titles: string[] = []
  const useCase = new CreateManagedAudio(store({ create: async (i) => (titles.push(i.title), audio) }))
  // Act
  const blank = await useCase.execute({ title: '  ', file, script: '' })
  await useCase.execute({ title: ' Two ', file, script: '' })
  // Assert
  expect(!blank.ok && blank.error.kind).toBe('InvalidInput')
  expect(titles).toEqual(['Two'])
})
