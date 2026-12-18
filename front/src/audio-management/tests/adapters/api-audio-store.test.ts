import { expect, test } from 'vitest'
import { ApiAudioStore } from '../../adapters/api-audio-store'

const out = { id: 3, name: 'Three', relative_path: 'Three.mp3', script: 'Hi' }

function recorder(status = 200, body: unknown = out) {
  const calls: { url: string; init?: RequestInit }[] = []
  const send = async (url: string, init?: RequestInit) => {
    calls.push({ url, init })
    return { ok: status < 400, status, json: async () => body }
  }
  return { calls, send }
}

test('lists and maps audios', async () => {
  const { send } = recorder(200, [out])
  expect(await new ApiAudioStore('http://api/', send).list()).toEqual([{ id: '3', name: 'Three', script: 'Hi', src: 'http://api/audios/3/file' }])
})

test('creates with a multipart body', async () => {
  // Arrange
  const { calls, send } = recorder(201)
  const file = new File(['x'], 'a.mp3')
  // Act
  await new ApiAudioStore('http://api', send).create({ title: 'Three', file, script: 'Hi' })
  // Assert
  const body = calls[0].init?.body as FormData
  expect(calls[0].url).toBe('http://api/audios')
  expect(calls[0].init?.method).toBe('POST')
  expect([body.get('title'), body.get('script'), (body.get('file') as File).name]).toEqual(['Three', 'Hi', 'a.mp3'])
})

test('patches only what is given and deletes by id', async () => {
  // Arrange
  const { calls, send } = recorder()
  const store = new ApiAudioStore('http://api', send)
  // Act
  await store.update('3', { script: 'New' })
  await store.remove('3')
  // Assert
  const body = calls[0].init?.body as FormData
  expect([calls[0].init?.method, body.get('script'), body.has('file')]).toEqual(['PATCH', 'New', false])
  expect([calls[1].url, calls[1].init?.method]).toEqual(['http://api/audios/3', 'DELETE'])
})

test.each([
  [409, 'conflict'],
  [422, 'invalid'],
  [404, 'not-found'],
  [500, 'unavailable'],
])('status %i becomes %s', async (status, reason) => {
  const { send } = recorder(status, {})
  await expect(new ApiAudioStore('http://api', send).remove('1')).rejects.toMatchObject({ reason })
})

test('a network failure becomes unavailable', async () => {
  const store = new ApiAudioStore('http://api', async () => {
    throw new TypeError('network')
  })
  await expect(store.list()).rejects.toMatchObject({ reason: 'unavailable' })
})

test('maps updated_at to updatedAt and leaves it out when null', async () => {
  const stamped = recorder(200, [{ ...out, updated_at: '2026-12-17T10:00:00+00:00' }])
  const old = recorder(200, [{ ...out, updated_at: null }])
  expect((await new ApiAudioStore('http://api', stamped.send).list())[0].updatedAt).toBe('2026-12-17T10:00:00+00:00')
  expect((await new ApiAudioStore('http://api', old.send).list())[0].updatedAt).toBeUndefined()
})
