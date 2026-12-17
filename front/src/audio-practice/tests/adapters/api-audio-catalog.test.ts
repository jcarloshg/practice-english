import { expect, test } from 'vitest'
import { ApiAudioCatalog } from '../../adapters/api-audio-catalog'

const reply = (ok: boolean, status: number, body: unknown) => async () => ({ ok, status, json: async () => body })

test('maps the API audios to audios that play from the file endpoint', async () => {
  const catalog = new ApiAudioCatalog(
    'http://api/',
    reply(true, 200, [{ id: 3, name: 'Once 02', relative_path: 'Once 02.m4a', script: 'Hello there' }]),
  )

  expect(await catalog.list()).toEqual([
    { id: '3', name: 'Once 02', script: 'Hello there', src: 'http://api/audios/3/file' },
  ])
})

test('rejects when the API answers with an error', async () => {
  const catalog = new ApiAudioCatalog('http://api', reply(false, 500, {}))

  await expect(catalog.list()).rejects.toThrow('500')
})

test('requests one audio by its id and maps it', async () => {
  // Arrange
  const urls: string[] = []
  const catalog = new ApiAudioCatalog('http://api', async (url) => {
    urls.push(url)
    return { ok: true, status: 200, json: async () => ({ id: 3, name: 'Three', relative_path: 'three.mp3', script: 'Hi' }) }
  })
  // Act
  const audio = await catalog.get('3')
  // Assert
  expect(urls).toEqual(['http://api/audios/3'])
  expect(audio).toEqual({ id: '3', name: 'Three', script: 'Hi', src: 'http://api/audios/3/file' })
})

test('returns undefined when the API answers 404', async () => {
  // Arrange
  const catalog = new ApiAudioCatalog('http://api', async () => ({ ok: false, status: 404, json: async () => ({}) }))
  // Act / Assert
  expect(await catalog.get('9')).toBeUndefined()
})
