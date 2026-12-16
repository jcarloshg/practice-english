// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import type { SessionState } from '../../../domain/practice-session'
import { PlayerControls } from '../../../adapters/ui/PlayerControls'

afterEach(cleanup)

const cases: [SessionState, string, boolean][] = [
  ['idle', 'Idle', false],
  ['playing', 'Playing', true],
  ['waiting', 'Waiting', true],
  ['paused', 'Paused', false],
]

for (const [state, label, running] of cases) {
  test(`shows "${label}" and the right enabled buttons while ${state}`, () => {
    // Arrange / Act
    render(<PlayerControls state={state} disabled={false} onPlay={() => {}} onPause={() => {}} />)
    // Assert
    expect(screen.getByRole('status').textContent).toContain(label)
    expect((screen.getByRole('button', { name: 'Play' }) as HTMLButtonElement).disabled).toBe(running)
    expect((screen.getByRole('button', { name: 'Pause' }) as HTMLButtonElement).disabled).toBe(!running)
  })
}

test('Play is disabled when nothing is selected', () => {
  // Arrange / Act
  render(<PlayerControls state="idle" disabled onPlay={() => {}} onPause={() => {}} />)
  // Assert
  expect((screen.getByRole('button', { name: 'Play' }) as HTMLButtonElement).disabled).toBe(true)
})
