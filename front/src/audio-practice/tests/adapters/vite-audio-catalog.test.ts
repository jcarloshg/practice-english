import { expect, test } from 'vitest'
import { ViteAudioCatalog } from '../../adapters/vite-audio-catalog'

test('lists only .m4a files with their name and url', async () => {
  // Arrange
  const catalog = new ViteAudioCatalog({
    '../assets/audios/Once 02.m4a': '/assets/once.m4a',
    '../assets/audios/Two.m4a': '/assets/two.m4a',
    '../assets/audios/notes.txt': '/assets/notes.txt',
  })

  // Act
  const audios = await catalog.list()

  // Assert
  expect(audios).toEqual([
    { id: 'Once 02.m4a', name: 'Once 02', src: '/assets/once.m4a' },
    { id: 'Two.m4a', name: 'Two', src: '/assets/two.m4a' },
  ])
})

test('returns an empty list when there are no files', async () => {
  // Arrange
  const catalog = new ViteAudioCatalog({})

  // Act
  const audios = await catalog.list()

  // Assert
  expect(audios).toEqual([])
})
