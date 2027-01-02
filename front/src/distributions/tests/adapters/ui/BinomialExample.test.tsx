// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { BinomialExample } from '../../../adapters/ui/BinomialExample'

expect.extend(matchers)
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

/** The LaTeX source of the steps, which KaTeX keeps beside each typeset formula. */
const stepsTex = () => [...screen.getByRole('list', { name: 'Step by step' }).querySelectorAll('annotation')].map((a) => a.textContent).join(' ')

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const rows = () => within(screen.getByRole('region', { name: 'All values of k' })).getAllByRole('row').slice(1, -1)
const totalRow = () => within(screen.getByRole('region', { name: 'All values of k' })).getAllByRole('row').at(-1)!
const ks = () => rows().map((row) => within(row).getAllByRole('cell')[1].textContent)
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const status = () => screen.getByRole('status').textContent

test('runs through every k from 0 to n, one value at a time', () => {
  // Arrange
  vi.useFakeTimers()
  render(<BinomialExample />)
  type('Trials per experiment (n)', '2')
  type('Successes to show (k)', '2')
  // Act / Assert
  press('Run')
  expect(ks()).toEqual(['0'])
  act(() => vi.advanceTimersByTime(1000))
  expect(ks()).toEqual(['1', '0'])
  act(() => vi.advanceTimersByTime(1000))
  expect(ks()).toEqual(['2', '1', '0'])
  expect(status()).toContain('k = 2 of 2')
  expect(screen.getByRole('button', { name: 'Run' })).toBeTruthy()
})

test('starts every run at 0, also after a pause', () => {
  // Arrange
  vi.useFakeTimers()
  render(<BinomialExample />)
  // Act / Assert
  press('Run')
  expect(ks()).toEqual(['0'])
  act(() => vi.advanceTimersByTime(1000))
  press('Pause')
  press('Run')
  expect(ks()).toEqual(['0'])
})

test('opens at the k of the form, and reaches n whatever that k is', () => {
  // Arrange
  render(<BinomialExample />)
  expect(status()).toContain('k = 5 of 30')
  // Act / Assert
  press('Next')
  expect(status()).toContain('k = 6 of 30')
  press('Prev')
  expect(status()).toContain('k = 5 of 30')
  press('Run instantly')
  expect(status()).toContain('k = 30 of 30')
  expect(screen.getByText('31 rows')).toBeTruthy()
  expect((screen.getByRole('button', { name: 'Next' }) as HTMLButtonElement).disabled).toBe(true)
  type('Successes to show (k)', '2')
  expect(ks()).toEqual(['2', '1', '0'])
})

test('has no field for a number of experiments', () => {
  // Arrange / Act
  render(<BinomialExample />)
  // Assert
  expect(screen.queryByLabelText('Number of experiments')).toBeNull()
})

test('explains an invalid k', () => {
  // Arrange
  render(<BinomialExample />)
  // Act
  type('Successes to show (k)', '101')
  // Assert
  expect(screen.getByRole('alert').textContent).toContain('from 0 to 30')
})

test('works out P(X = k) step by step', () => {
  // Arrange
  render(<BinomialExample />)
  type('Probability of success (p)', '0.5')
  type('Trials per experiment (n)', '4')
  // Act
  type('Successes to show (k)', '2')
  // Assert
  const steps = stepsTex()
  expect(steps).toContain('\\binom{4}{2} &= \\frac{4!}{2!\\;2!}')
  expect(steps).toContain('\\frac{4 \\cdot 3}{2 \\cdot 1}')
  expect(steps).toContain('&= 6 \\\\[4pt] &\\quad \\cdot 0.25')
  expect(steps).toContain('P(X = 2) = 0.375')
})

test('shows the selected row on the whole page, and goes back when the run moves', () => {
  // Arrange
  render(<BinomialExample />)
  type('Probability of success (p)', '0.5')
  type('Trials per experiment (n)', '4')
  type('Successes to show (k)', '3')
  // Act
  fireEvent.click(screen.getByRole('radio', { name: 'Show k = 1' }))
  // Assert
  expect(ks()).toEqual(['3', '2', '1', '0'])
  expect(status()).toContain('Showing k = 1 of 4: P(X = 1) = 0.25')
  for (const result of ['P(X = 1) = 0.25', 'P(X \\le 1) = 0.3125', 'P(X \\ge 1) = 0.9375', 'k - \\mu = -1']) expect(stepsTex()).toContain(result)
  fireEvent.click(rows()[1])
  expect(status()).toContain('Showing k = 2 of 4')
  press('Prev')
  expect(status()).toContain('Showing k = 2 of 4')
  press('Run instantly')
  expect(status()).toContain('Showing k = 4 of 4')
})

test('hides a column from the Columns menu, and has no search box', async () => {
  // Arrange
  render(<BinomialExample />)
  expect(screen.queryByRole('searchbox')).toBeNull()
  fireEvent.keyDown(screen.getByRole('button', { name: 'Columns' }), { key: 'Enter' })
  // Act
  fireEvent.click(await screen.findByRole('menuitemcheckbox', { name: 'k − mean' }))
  // Assert
  expect(screen.queryByRole('columnheader', { name: 'k − mean', hidden: true })).toBeNull()
})

test('explains every formula it uses, as the glossary does', () => {
  // Arrange / Act
  render(<BinomialExample />)
  // Assert
  const names = within(screen.getByRole('table', { name: 'Formulas used on this page' })).getAllByRole('rowheader').map((cell) => cell.textContent)
  expect(names).toHaveLength(11)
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

test('totals the counts and chances of every k in a last row', () => {
  // Arrange
  render(<BinomialExample />)
  type('Trials per experiment (n)', '4')
  type('Probability of success (p)', '0.5')
  // Act
  press('Run instantly')
  // Assert
  const cells = within(totalRow()).getAllByRole('cell').map((cell) => cell.textContent)
  expect(cells.filter(Boolean)).toEqual(['Total', '16', '1', '1'])
})
