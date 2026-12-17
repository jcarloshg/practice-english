import { expect, test } from 'vitest'
import { GetAudio } from '../../application/get-audio'
import { FakeAudioCatalog } from '../fakes'

const audio = (n: number) => ({ id: `${n}`, name: `Audio ${n}`, src: `/${n}.m4a` })

test('returns the audio requested by id', async () => {
  // Arrange
  const useCase = new GetAudio(new FakeAudioCatalog([audio(1), audio(2)]))
  // Act
  const result = await useCase.execute('2')
  // Assert
  expect(result).toEqual({ ok: true, value: audio(2) })
})

test('reports AudioNotFound for an unknown id', async () => {
  // Arrange / Act
  const result = await new GetAudio(new FakeAudioCatalog([audio(1)])).execute('9')
  // Assert
  expect(result).toMatchObject({ ok: false, error: { kind: 'AudioNotFound' } })
})

test('reports CatalogUnavailable when the catalog fails', async () => {
  // Arrange
  const catalog = new FakeAudioCatalog()
  catalog.get = async () => Promise.reject(new Error('down'))
  // Act
  const result = await new GetAudio(catalog).execute('1')
  // Assert
  expect(result).toMatchObject({ ok: false, error: { kind: 'CatalogUnavailable' } })
})
