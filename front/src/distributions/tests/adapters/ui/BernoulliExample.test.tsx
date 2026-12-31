// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { BernoulliExample } from '../../../adapters/ui/BernoulliExample'

expect.extend(matchers)
afterEach(cleanup)

test('runs the chosen number of tries, clears them when p changes, and resets', () => {
  // Arrange
  render(<BernoulliExample />)
  const tries = screen.getByLabelText('Number of tries')
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Run trials' }))
  // Assert
  expect(screen.getByRole('status').textContent).toContain('in 100 trials')
  fireEvent.change(screen.getByLabelText('Probability of success (p)'), { target: { value: '1' } })
  expect(screen.getByRole('status').textContent).toContain('Trials cleared')
  fireEvent.change(tries, { target: { value: '3' } })
  fireEvent.click(screen.getByRole('button', { name: 'Run trials' }))
  expect(screen.getByRole('status').textContent).toContain('3 successes in 3 trials')
  expect(screen.getByRole('img').getAttribute('aria-label')).toContain('observed 1.00, 3 of 3 tries')
  fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
  expect(screen.getByRole('status').textContent).toContain('Trials cleared')
})

test('works out the steps for the typed p and rejects invalid input', () => {
  // Arrange
  render(<BernoulliExample />)
  const p = screen.getByLabelText('Probability of success (p)')
  // Act
  fireEvent.click(screen.getByRole('button', { name: /Step by step/ }))
  fireEvent.change(p, { target: { value: '0.2' } })
  // Assert
  expect(screen.getByRole('cell', { name: '0.2¹ · 0.8⁰ = 0.2' })).toBeTruthy()
  expect(screen.getByRole('cell', { name: '0.2⁰ · 0.8¹ = 0.8' })).toBeTruthy()
  expect(screen.getByText('σ² = 0.16')).toBeTruthy()
  expect(screen.getByText('σ = 0.4')).toBeTruthy()
  expect(screen.getByText('Median = 0')).toBeTruthy()
  fireEvent.change(p, { target: { value: '2' } })
  expect(screen.getByRole('alert').textContent).toContain('from 0 to 1')
  expect((screen.getByRole('button', { name: 'Run trials' }) as HTMLButtonElement).disabled).toBe(true)
})

test('undoes a reset and a change of p', () => {
  // Arrange
  render(<BernoulliExample />)
  const p = screen.getByLabelText('Probability of success (p)') as HTMLInputElement
  fireEvent.click(screen.getByRole('button', { name: 'Run trials' }))
  const before = screen.getByRole('status').textContent
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
  fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
  // Assert
  expect(screen.getByRole('status').textContent).toBe(before)
  fireEvent.change(p, { target: { value: '0' } })
  fireEvent.change(p, { target: { value: '0.2' } })
  fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
  expect(p.value).toBe('0.5')
  expect(screen.getByRole('status').textContent).toBe(before)
})

test('has no accessibility violations', async () => {
  // Arrange
  const { container } = render(<BernoulliExample />)
  // Act
  const results = await axe(container)
  // Assert
  expect(results).toHaveNoViolations()
})
