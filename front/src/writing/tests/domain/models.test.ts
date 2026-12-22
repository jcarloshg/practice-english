import { expect, test } from 'vitest'
import { resolveModel } from '../../domain/models'

const catalog = { models: ['a', 'b'], defaultModel: 'b' }

test('keeps the remembered model while it is enabled', () => {
  expect(resolveModel('a', catalog)).toBe('a')
})

test('falls back to the default, then the first, then nothing', () => {
  expect(resolveModel('gone', catalog)).toBe('b')
  expect(resolveModel(undefined, { models: ['a', 'b'], defaultModel: null })).toBe('a')
  expect(resolveModel('gone', { models: [], defaultModel: null })).toBeUndefined()
})
