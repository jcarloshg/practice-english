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
  // Newest first. Selection box, number, x, failures, share, P(X = x), x − mean, equals k, times k, share of k, mean so far.
  expect(within(rows()[0]).getAllByRole('cell').map((cell) => cell.textContent)).toEqual(['', '3', '5', '0', '1', '1', '0', '✓ Yes', '3', '1', '5'])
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

const numbers = () => rows().map((row) => within(row).getAllByRole('cell')[1].textContent)
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

test('pages and sorts the experiments, and selects rows', () => {
  // Arrange
  render(<BinomialExample />)
  type('Number of experiments', '25')
  press('Run instantly')
  expect(rows()).toHaveLength(10)
  expect(numbers()[0]).toBe('25')
  // Act / Assert
  press('Last page')
  expect(numbers()).toEqual(['5', '4', '3', '2', '1'])
  press('Experiment')
  expect(screen.getByRole('columnheader', { name: 'Experiment' }).getAttribute('aria-sort')).toBe('ascending')
  press('First page')
  expect(numbers()[0]).toBe('1')
  fireEvent.click(screen.getByRole('checkbox', { name: 'Select experiment 1' }))
  expect(screen.getByText('1 of 25 row(s) selected.')).toBeTruthy()
  press('Clean')
  press('Clear experiments')
  press('Run instantly')
  expect(screen.getByText('0 of 25 row(s) selected.')).toBeTruthy()
})

test('hides a column from the Columns menu, and has no search box', async () => {
  // Arrange
  render(<BinomialExample />)
  expect(screen.queryByRole('searchbox')).toBeNull()
  fireEvent.keyDown(screen.getByRole('button', { name: 'Columns' }), { key: 'Enter' })
  // Act
  fireEvent.click(await screen.findByRole('menuitemcheckbox', { name: 'Mean so far' }))
  // Assert
  expect(screen.queryByRole('columnheader', { name: 'Mean so far', hidden: true })).toBeNull()
})

test('draws a theoretical chart and, after experiments, an observed one', () => {
  // Arrange
  render(<BinomialExample />)
  expect(screen.getByRole('img', { name: /^Theoretical probability/ })).toBeTruthy()
  expect(screen.queryByRole('img', { name: /^Observed share/ })).toBeNull()
  // Act
  press('Run instantly')
  // Assert
  expect(screen.getByRole('img', { name: /^Observed share of 100 experiments/ })).toBeTruthy()
})

test('explains every formula it uses, as the glossary does', () => {
  // Arrange / Act
  render(<BinomialExample />)
  // Assert
  const names = within(screen.getByRole('table', { name: 'Formulas used on this page' })).getAllByRole('rowheader').map((cell) => cell.textContent)
  expect(names).toHaveLength(13)
  expect(names).toContain('Binomial probability')
})

test('has no accessibility violations', async () => {
  // Arrange
  const { container } = render(<BinomialExample />)
  // Act
  const results = await axe(container)
  // Assert
  expect(results).toHaveNoViolations()
})
