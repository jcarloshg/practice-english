import { expect, test } from 'vitest'
import { RegisterWordClick } from '../../application/register-word-click'

test('returns the new count from the gateway', async () => {
  const calls: string[][] = []
  const useCase = new RegisterWordClick({ register: async (id, word) => (calls.push([id, word]), 4) })

  const result = await useCase.execute('1', 'Hello,')

  expect(result).toEqual({ ok: true, value: 4 })
  expect(calls).toEqual([['1', 'hello']])
})

test('maps a gateway failure to ClickFailed', async () => {
  const useCase = new RegisterWordClick({ register: async () => Promise.reject(new Error('down')) })

  const result = await useCase.execute('1', 'hello')

  expect(result).toMatchObject({ ok: false, error: { kind: 'ClickFailed' } })
})

test('fails without calling the gateway when the text has no word', async () => {
  let called = false
  const useCase = new RegisterWordClick({ register: async () => ((called = true), 1) })

  const result = await useCase.execute('1', '!!!')

  expect(result.ok).toBe(false)
  expect(called).toBe(false)
})
