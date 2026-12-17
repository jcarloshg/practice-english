// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { PlayAudioButton } from '../../../adapters/ui/PlayAudioButton'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

class FakeAudio {
  static last: FakeAudio
  listeners: Record<string, () => void> = {}
  src: string
  constructor(src: string) {
    this.src = src
    FakeAudio.last = this
  }
  addEventListener(name: string, fn: () => void) {
    this.listeners[name] = fn
  }
  async play() {
    this.listeners.play?.()
  }
  pause() {
    this.listeners.pause?.()
  }
}

test('plays the audio from its url and switches to a pause button', async () => {
  // Arrange
  vi.stubGlobal('Audio', FakeAudio)
  render(<PlayAudioButton name="One" src="http://api/audios/1/file" />)
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Play One' }))
  // Assert
  expect(await screen.findByRole('button', { name: 'Pause One' })).toBeTruthy()
  expect(FakeAudio.last.src).toBe('http://api/audios/1/file')
})

test('pauses when pressed again', async () => {
  // Arrange
  vi.stubGlobal('Audio', FakeAudio)
  render(<PlayAudioButton name="One" src="/1" />)
  fireEvent.click(screen.getByRole('button', { name: 'Play One' }))
  await screen.findByRole('button', { name: 'Pause One' })
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Pause One' }))
  // Assert
  await waitFor(() => expect(screen.getByRole('button', { name: 'Play One' })).toBeTruthy())
})

test('tells the user when the audio cannot be played', async () => {
  // Arrange
  vi.stubGlobal('Audio', class extends FakeAudio {
    async play() {
      throw new Error('blocked')
    }
  })
  render(<PlayAudioButton name="One" src="/1" />)
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Play One' }))
  // Assert
  expect((await screen.findByRole('alert')).textContent).toBe('Could not play this audio.')
})
