import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { HtmlAudioPlayer } from '../../adapters/html-audio-player'

class FakeElement extends EventTarget {
  src = ''
  currentTime = 0
  duration = 30
  paused = true
  play = vi.fn(async () => {
    this.paused = false
  })
  pause = vi.fn(() => {
    this.paused = true
  })
}

const audio = { id: '1', name: 'Once', src: '/once.m4a' }

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

test('load resolves with the duration once metadata is available', async () => {
  // Arrange
  const el = new FakeElement()
  const player = new HtmlAudioPlayer(el as never)

  // Act
  const loading = player.load(audio)
  el.dispatchEvent(new Event('loadedmetadata'))

  // Assert
  await expect(loading).resolves.toEqual({ duration: 30 })
})

test('load rejects when the element reports an error', async () => {
  // Arrange
  const el = new FakeElement()
  const player = new HtmlAudioPlayer(el as never)

  // Act
  const loading = player.load(audio)
  el.dispatchEvent(new Event('error'))

  // Assert
  await expect(loading).rejects.toThrow()
})

test('playRange starts at the range start and stops once the end is reached', async () => {
  // Arrange
  const el = new FakeElement()
  const player = new HtmlAudioPlayer(el as never)
  const outcome = vi.fn()

  // Act
  const playing = player.playRange({ start: 2, end: 4 }, new AbortController().signal).then(outcome)
  await vi.advanceTimersByTimeAsync(20)
  const startedAt = el.currentTime
  el.currentTime = 4.01
  await vi.advanceTimersByTimeAsync(20)
  await playing

  // Assert
  expect(startedAt).toBe(2)
  expect(outcome).toHaveBeenCalledWith('ended')
  expect(el.pause).toHaveBeenCalled()
})

test('playRange resolves aborted when the signal fires', async () => {
  // Arrange
  const el = new FakeElement()
  const player = new HtmlAudioPlayer(el as never)
  const controller = new AbortController()
  const playing = player.playRange({ start: 0, end: 10 }, controller.signal)
  await vi.advanceTimersByTimeAsync(20)

  // Act
  controller.abort()

  // Assert
  await expect(playing).resolves.toBe('aborted')
})

test('setPlaybackRate sets the element speed and keeps the pitch', () => {
  // Arrange
  const el = Object.assign(new FakeElement(), { playbackRate: 1, preservesPitch: false })
  const player = new HtmlAudioPlayer(el as never)

  // Act
  player.setPlaybackRate(1.5)

  // Assert
  expect(el.playbackRate).toBe(1.5)
  expect(el.preservesPitch).toBe(true)
})

test('playRange follows a range end that changes while playing', async () => {
  // Arrange
  const el = new FakeElement()
  const player = new HtmlAudioPlayer(el as never)
  let end = 10
  let finished = false

  // Act
  const playing = player.playRange(() => ({ start: 2, end }), new AbortController().signal).then(() => {
    finished = true
  })
  el.currentTime = 5
  await vi.advanceTimersByTimeAsync(50)
  const stillPlaying = !finished
  end = 4
  await vi.advanceTimersByTimeAsync(50)
  await playing

  // Assert
  expect(stillPlaying).toBe(true)
  expect(finished).toBe(true)
  expect(el.pause).toHaveBeenCalled()
})
