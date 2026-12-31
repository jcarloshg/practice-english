// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { CombinationsPage } from '../../../adapters/ui/CombinationsPage'

expect.extend(matchers)
afterEach(cleanup)

/** The LaTeX source of the steps, which KaTeX keeps beside each typeset formula. */
const stepsTex = () => [...screen.getByRole('list', { name: 'Step by step' }).querySelectorAll('annotation')].map((a) => a.textContent).join(' ')

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

test('lists every combination for n and k', () => {
  // Arrange
  render(<CombinationsPage />)
  // Act
  type('Items (n)', '3')
  // Assert
  const items = within(screen.getByRole('list', { name: 'All combinations' })).getAllByRole('listitem')
  expect(items.map((item) => item.textContent)).toEqual(['{1, 2}', '{1, 3}', '{2, 3}'])
})

test('keeps k within n', () => {
  // Arrange
  render(<CombinationsPage />)
  // Act
  type('Items (n)', '1')
  // Assert
  expect((screen.getByLabelText('Items to choose (k)') as HTMLInputElement).value).toBe('1')
  expect(stepsTex()).toContain('1 possible combinations')
})

test('shows the formula and the cancelling in detail', () => {
  // Arrange / Act
  render(<CombinationsPage />)
  // Assert
  expect(stepsTex()).toContain('\\frac{5!}{2!\\,(5-2)!}')
  expect(stepsTex()).toContain('\\frac{5 \\cdot 4 \\cdot \\cancel{3!}}{(2 \\cdot 1) \\cdot \\cancel{3!}}')
  expect(stepsTex()).toContain('\\frac{20}{2}')
})

test('has no accessibility violations', async () => {
  // Arrange
  const { container } = render(<CombinationsPage />)
  // Act
  const results = await axe(container)
  // Assert
  expect(results).toHaveNoViolations()
})
