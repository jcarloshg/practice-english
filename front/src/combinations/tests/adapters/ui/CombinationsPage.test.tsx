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

test('lists the combinations and marks the ones drawn', () => {
  // Arrange
  render(<CombinationsPage />)
  type('Items (n)', '3')
  type('Items to choose (k)', '3')
  type('Number of draws', '4')
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Run instantly' }))
  // Assert
  expect(within(screen.getByRole('list', { name: 'All combinations' })).getByRole('listitem').textContent).toBe('{1, 2, 3} ×4')
  expect(screen.getByText('Seen 1 of 1')).toBeTruthy()
  expect(screen.getByRole('status').textContent).toBe('Draw 4: {1, 2, 3}')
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

test('has no accessibility violations', async () => {
  // Arrange
  const { container } = render(<CombinationsPage />)
  // Act
  const results = await axe(container)
  // Assert
  expect(results).toHaveNoViolations()
})
