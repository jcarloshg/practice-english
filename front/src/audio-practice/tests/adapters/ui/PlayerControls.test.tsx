// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import type { SessionState } from '../../../domain/practice-session'
import { PlayerControls } from '../../../adapters/ui/PlayerControls'

afterEach(cleanup)

const cases: [SessionState, string][] = [
  ['idle', 'Play'],
  ['playing', 'Pause'],
  ['waiting', 'Pause'],
  ['paused', 'Play'],
]

for (const [state, button] of cases) {
  test(`shows one "${button}" button while ${state}`, () => {
    // Arrange / Act
    render(<PlayerControls state={state} disabled={false} onPlay={() => {}} onPause={() => {}} />)
    // Assert
    expect(screen.getAllByRole('button', { name: /^(Play|Pause)$/ })).toHaveLength(1)
    expect(screen.getByRole('button', { name: button })).toBeTruthy()
  })
}

test('plays when idle and pauses when playing', () => {
  // Arrange
  const onPlay = vi.fn()
  const onPause = vi.fn()
  const { rerender } = render(<PlayerControls state="idle" disabled={false} onPlay={onPlay} onPause={onPause} />)
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Play' }))
  rerender(<PlayerControls state="playing" disabled={false} onPlay={onPlay} onPause={onPause} />)
  fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
  // Assert
  expect(onPlay).toHaveBeenCalledTimes(1)
  expect(onPause).toHaveBeenCalledTimes(1)
})

test('the button is disabled when nothing is selected', () => {
  // Arrange / Act
  render(<PlayerControls state="idle" disabled onPlay={() => {}} onPause={() => {}} />)
  // Assert
  expect((screen.getByRole('button', { name: 'Play' }) as HTMLButtonElement).disabled).toBe(true)
})

test('Previous and Next are disabled without a neighbour and call their handlers otherwise', () => {
  // Arrange
  const onNext = vi.fn()
  const { rerender } = render(<PlayerControls state="idle" disabled={false} onPlay={() => {}} onPause={() => {}} />)
  // Assert
  expect((screen.getByRole('button', { name: 'Previous' }) as HTMLButtonElement).disabled).toBe(true)
  expect((screen.getByRole('button', { name: 'Next' }) as HTMLButtonElement).disabled).toBe(true)
  // Act
  rerender(<PlayerControls state="idle" disabled={false} onPlay={() => {}} onPause={() => {}} onNext={onNext} />)
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  // Assert
  expect(onNext).toHaveBeenCalledTimes(1)
})
