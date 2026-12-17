import { expect, test } from 'vitest'
import { ApiWordClickGateway } from '../../adapters/api-word-click-gateway'

test('posts to the url-encoded word endpoint and returns the count', async () => {
  const urls: string[] = []
  const gateway = new ApiWordClickGateway('http://api/', async (url, init) => {
    urls.push(`${init.method} ${url}`)
    return { ok: true, status: 200, json: async () => ({ word: "don't", clicks: 4 }) }
  })

  const count = await gateway.register('1', "don't")

  expect(count).toBe(4)
  expect(urls).toEqual(["POST http://api/audios/1/words/don't/clicks"])
})

test('rejects when the API answers with an error', async () => {
  const gateway = new ApiWordClickGateway('http://api', async () => ({ ok: false, status: 404, json: async () => ({}) }))

  await expect(gateway.register('9', 'hello')).rejects.toThrow('404')
})
