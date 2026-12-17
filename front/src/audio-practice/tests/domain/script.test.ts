import { expect, test } from 'vitest'
import { normalizeWord, splitScript } from '../../domain/script'

test('splits words and punctuation into tokens', () => {
  const script = 'Hello, world!'

  const tokens = splitScript(script)

  expect(tokens).toEqual([
    { kind: 'word', text: 'Hello', word: 'hello' },
    { kind: 'text', text: ', ' },
    { kind: 'word', text: 'world', word: 'world' },
    { kind: 'text', text: '!' },
  ])
})

test('gives no tokens for an empty script', () => {
  const script = ''

  const tokens = splitScript(script)

  expect(tokens).toEqual([])
})

test('keeps the apostrophe inside a word', () => {
  const script = "Don't stop"

  const words = splitScript(script).filter((t) => t.kind === 'word')

  expect(words.map((t) => t.kind === 'word' && t.word)).toEqual(["don't", 'stop'])
})

test('normalizes case and edge punctuation', () => {
  const raw = '"Hello,"'

  const word = normalizeWord(raw)

  expect(word).toBe('hello')
})
