// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { BernoulliExample } from '../../../adapters/ui/BernoulliExample'

expect.extend(matchers)
afterEach(cleanup)

test('runs the chosen number of trials, clears them when p changes, and cleans', () => {
  // Arrange
  render(<BernoulliExample />)
  const tries = screen.getByLabelText('Number of trials')
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Run trials' }))
  // Assert
  expect(screen.getByRole('status').textContent).toContain('in 100 trials')
  fireEvent.change(screen.getByLabelText('Probability of success (p)'), { target: { value: '1' } })
  expect(screen.getByRole('status').textContent).toContain('No trials yet')
  fireEvent.change(tries, { target: { value: '3' } })
  fireEvent.click(screen.getByRole('button', { name: 'Run trials' }))
  expect(screen.getByRole('status').textContent).toContain('3 successes in 3 trials')
  // one header row and one row per trial
  expect(within(screen.getByRole('region', { name: 'All trials' })).getAllByRole('row')).toHaveLength(4)
  expect(screen.getByRole('img').getAttribute('aria-label')).toContain('observed 1.00, 3 of 3 trials')
  fireEvent.click(screen.getByRole('button', { name: 'Clean' }))
  expect(screen.getByRole('status').textContent).toContain('No trials yet')
})

test('applies the formula to the typed p and rejects invalid input', () => {
  // Arrange
  render(<BernoulliExample />)
  const p = screen.getByLabelText('Probability of success (p)')
  // Act
  fireEvent.change(p, { target: { value: '0.2' } })
  // Assert
  expect(screen.getByRole('cell', { name: '0.2¹ · 0.8⁰ = 0.2' })).toBeTruthy()
  expect(screen.getByRole('cell', { name: '0.2⁰ · 0.8¹ = 0.8' })).toBeTruthy()
  fireEvent.change(p, { target: { value: '2' } })
  expect(screen.getByRole('alert').textContent).toContain('from 0 to 1')
  expect((screen.getByRole('button', { name: 'Run trials' }) as HTMLButtonElement).disabled).toBe(true)
})

test('has no accessibility violations', async () => {
  // Arrange
  const { container } = render(<BernoulliExample />)
  // Act
  const results = await axe(container)
  // Assert
  expect(results).toHaveNoViolations()
})
