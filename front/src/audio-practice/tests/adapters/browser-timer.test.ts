import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { BrowserTimer } from '../../adapters/browser-timer'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

test('elapses after the requested seconds, not before', async () => {
  // Arrange
  const timer = new BrowserTimer()
  const settled = vi.fn()

  // Act
  void timer.wait(2, new AbortController().signal).then(settled)
  await vi.advanceTimersByTimeAsync(1999)
  const beforeDeadline = settled.mock.calls.length
  await vi.advanceTimersByTimeAsync(1)

  // Assert
  expect(beforeDeadline).toBe(0)
  expect(settled).toHaveBeenCalledWith('elapsed')
})

test('resolves aborted immediately when the signal fires', async () => {
  // Arrange
  const timer = new BrowserTimer()
  const controller = new AbortController()
  const pending = timer.wait(60, controller.signal)

  // Act
  controller.abort()

  // Assert
  await expect(pending).resolves.toBe('aborted')
})

test('resolves aborted when the signal is already aborted', async () => {
  // Arrange
  const timer = new BrowserTimer()
  const controller = new AbortController()
  controller.abort()

  // Act
  const outcome = await timer.wait(2, controller.signal)

  // Assert
  expect(outcome).toBe('aborted')
})
