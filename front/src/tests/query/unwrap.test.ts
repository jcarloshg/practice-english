import { expect, test } from 'vitest'
import { fail, ok } from '../../audio-practice/domain/result'
import { unwrap } from '../../query/unwrap'

test('unwrap returns the value of an ok result', () => {
  const result = ok(42)

  const value = unwrap(result)

  expect(value).toBe(42)
})

test('unwrap throws the error of a failed result', () => {
  const error = new Error('no audios')
  const result = fail(error)

  const act = () => unwrap(result)

  expect(act).toThrow(error)
})
