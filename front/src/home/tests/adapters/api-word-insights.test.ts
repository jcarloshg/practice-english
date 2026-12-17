import { expect, test } from 'vitest'
import { ApiWordInsights } from '../../adapters/api-word-insights'

test('requests the top words with the limit', async () => {
  // Arrange
  const urls: string[] = []
  const api = new ApiWordInsights('http://api/', async (url) => {
    urls.push(url)
    return { ok: true, status: 200, json: async () => [{ word: 'hello', clicks: 4 }] }
  })
  // Act
  const result = await api.topWords(10)
  // Assert
  expect(urls).toEqual(['http://api/words/top?limit=10'])
  expect(result).toEqual([{ word: 'hello', clicks: 4 }])
})

test('url-encodes the word and maps audio ids to strings', async () => {
  // Arrange
  const urls: string[] = []
  const api = new ApiWordInsights('http://api', async (url) => {
    urls.push(url)
    return { ok: true, status: 200, json: async () => [{ id: 7, name: 'Seven', script: 'x' }] }
  })
  // Act
  const result = await api.audiosWithWord("don't")
  // Assert
  expect(urls).toEqual(["http://api/words/don't/audios"])
  expect(result).toEqual([{ id: '7', name: 'Seven' }])
})

test('rejects when the API answers with an error', async () => {
  // Arrange
  const api = new ApiWordInsights('http://api', async () => ({ ok: false, status: 500, json: async () => ({}) }))
  // Act / Assert
  await expect(api.topWords(10)).rejects.toThrow('500')
})
