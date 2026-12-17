import { expect, test, vi } from 'vitest'
import { GetTopWords } from '../../application/get-top-words'
import { ListAudiosByWord } from '../../application/list-audios-by-word'
import type { WordInsights } from '../../ports/outbound/word-insights'

const insights = (overrides: Partial<WordInsights> = {}): WordInsights => ({
  topWords: async () => [{ word: 'hello', clicks: 4 }],
  audiosWithWord: async () => [{ id: '1', name: 'One' }],
  ...overrides,
})

test('asks for the top 10 words', async () => {
  // Arrange
  const topWords = vi.fn(async () => [])
  // Act
  await new GetTopWords(insights({ topWords })).execute()
  // Assert
  expect(topWords).toHaveBeenCalledWith(10)
})

test('returns the top words', async () => {
  // Arrange / Act
  const result = await new GetTopWords(insights()).execute()
  // Assert
  expect(result).toEqual({ ok: true, value: [{ word: 'hello', clicks: 4 }] })
})

test('maps a gateway failure to an error with a message', async () => {
  // Arrange
  const failing = insights({ topWords: async () => Promise.reject(new Error('down')) })
  // Act
  const result = await new GetTopWords(failing).execute()
  // Assert
  expect(result).toMatchObject({ ok: false, error: { kind: 'TopWordsFailed' } })
})

test('lists the audios of a word and maps failures', async () => {
  // Arrange
  const failing = insights({ audiosWithWord: async () => Promise.reject(new Error('down')) })
  // Act
  const good = await new ListAudiosByWord(insights()).execute('hello')
  const bad = await new ListAudiosByWord(failing).execute('hello')
  // Assert
  expect(good).toEqual({ ok: true, value: [{ id: '1', name: 'One' }] })
  expect(bad).toMatchObject({ ok: false, error: { kind: 'AudiosFailed' } })
})
