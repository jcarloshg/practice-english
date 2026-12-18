// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import type { SessionState } from '../../../domain/practice-session'
import { PlayerStatus } from '../../../adapters/ui/PlayerStatus'

afterEach(cleanup)

const cases: [SessionState, string][] = [
  ['idle', 'Idle'],
  ['playing', 'Playing'],
  ['waiting', 'Waiting'],
  ['paused', 'Paused'],
]

for (const [state, label] of cases) {
  test(`announces "${label}" while ${state}`, () => {
    // Arrange / Act
    render(<PlayerStatus state={state} />)
    // Assert
    expect(screen.getByRole('status').textContent).toContain(label)
  })
}
