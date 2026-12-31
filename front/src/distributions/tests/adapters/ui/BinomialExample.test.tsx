// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { BinomialExample } from '../../../adapters/ui/BinomialExample'

expect.extend(matchers)
afterEach(cleanup)

/** The LaTeX source of the steps, which KaTeX keeps beside each typeset formula. */
const stepsTex = () => [...screen.getByRole('list', { name: 'Step by step' }).querySelectorAll('annotation')].map((a) => a.textContent).join(' ')

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const rows = () => within(screen.getByRole('region', { name: 'All experiments' })).getAllByRole('row').slice(1)

test('runs experiments, steps through them and cleans them after confirming', () => {
  // Arrange
  render(<BinomialExample />)
  type('Probability of success (p)', '1')
  type('Trials per experiment (n)', '5')
  type('Successes to study (k)', '5')
  type('Number of experiments', '3')
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Run instantly' }))
  // Assert
  expect(rows()).toHaveLength(3)
  expect(screen.getByRole('cell', { name: '3 / 3 = 1' })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Prev' }))
  expect(rows()).toHaveLength(2)
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(rows()).toHaveLength(3)
  fireEvent.click(screen.getByRole('button', { name: 'Clean' }))
  fireEvent.click(screen.getByRole('button', { name: 'Clear experiments' }))
  expect(screen.getByRole('status').textContent).toContain('No experiments yet')
})

test('explains an invalid k', () => {
  // Arrange
  render(<BinomialExample />)
  // Act
  type('Successes to study (k)', '101')
  // Assert
  expect(screen.getByRole('alert').textContent).toContain('from 0 to 100')
})

test('works out P(X = k) step by step', () => {
  // Arrange
  render(<BinomialExample />)
  type('Probability of success (p)', '0.5')
  type('Trials per experiment (n)', '4')
  // Act
  type('Successes to study (k)', '2')
  // Assert
  const steps = stepsTex()
  expect(steps).toContain('\\binom{4}{2} &= \\frac{4!}{2!\\;2!}')
  expect(steps).toContain('\\frac{4 \\cdot 3}{2 \\cdot 1}')
  expect(steps).toContain('&= 6 \\\\[4pt] &\\quad \\cdot 0.25')
  expect(steps).toContain('P(X = 2) = 0.375')
})

test('has no accessibility violations', async () => {
  // Arrange
  const { container } = render(<BinomialExample />)
  // Act
  const results = await axe(container)
  // Assert
  expect(results).toHaveNoViolations()
})
