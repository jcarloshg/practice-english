import { expect, test } from 'vitest'
import { FakeAudioCatalog } from '../fakes'
import { ListAudios } from '../../application/list-audios'

const audio = (n: number) => ({ id: `${n}`, name: `Audio ${n}`, src: `/${n}.m4a` })

test('returns the audios in the catalog', async () => {
  // Arrange
  const useCase = new ListAudios(new FakeAudioCatalog([audio(1), audio(2), audio(3)]))

  // Act
  const result = await useCase.execute()

  // Assert
  expect(result).toMatchObject({ ok: true })
  expect(result.ok && result.value).toHaveLength(3)
})

test('reports NoAudios when the catalog is empty', async () => {
  // Arrange
  const useCase = new ListAudios(new FakeAudioCatalog([]))

  // Act
  const result = await useCase.execute()

  // Assert
  expect(result).toEqual({ ok: false, error: { kind: 'NoAudios', message: 'Not audios available' } })
})

test('fails with CatalogUnavailable when the catalog throws', async () => {
  const result = await new ListAudios({ list: async () => Promise.reject(new Error('down')), get: async () => undefined }).execute()

  expect(result).toEqual({ ok: false, error: { kind: 'CatalogUnavailable', message: 'Could not load the audios. Check that the API is running.' } })
})
