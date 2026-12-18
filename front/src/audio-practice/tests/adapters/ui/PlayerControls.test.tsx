// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import type { SessionState } from '../../../domain/practice-session'
import { PlayerControls } from '../../../adapters/ui/PlayerControls'

afterEach(cleanup)

const cases: [SessionState, string, string][] = [
  ['idle', 'Idle', 'Play'],
  ['playing', 'Playing', 'Pause'],
  ['waiting', 'Waiting', 'Pause'],
  ['paused', 'Paused', 'Play'],
]

for (const [state, label, button] of cases) {
  test(`shows "${label}" and a single "${button}" button while ${state}`, () => {
    // Arrange / Act
    render(<PlayerControls state={state} disabled={false} onPlay={() => {}} onPause={() => {}} />)
    // Assert
    expect(screen.getByRole('status').textContent).toContain(label)
    expect(screen.getAllByRole('button')).toHaveLength(1)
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
