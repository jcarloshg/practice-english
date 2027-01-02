// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { ProbabilityPage } from '../../../adapters/ui/ProbabilityPage'

expect.extend(matchers)
afterEach(cleanup)

/** The LaTeX source of the steps, which KaTeX keeps beside each typeset formula. */
const stepsTex = () => [...screen.getByRole('list', { name: 'Step by step' }).querySelectorAll('annotation')].map((a) => a.textContent).join(' ')

const face = (event: string, value: string) => within(screen.getByRole('group', { name: event })).getByRole('button', { name: value })

test('shows the seven concepts for the starting events', () => {
  // Arrange / Act
  render(<ProbabilityPage />)
  // Assert
  const titles = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
  expect(titles).toEqual(['1. Probability', '2. Complement', '3. Union', '4. Intersection', '5. Mutually exclusive', '6. Conditional probability', '7. Independence'])
  expect(stepsTex()).toContain('P(A \\mid B) = 0.5')
  expect(stepsTex()).toContain('\\text{Independent}')
})

test('updates the sample space and the steps when an event changes', () => {
  // Arrange
  render(<ProbabilityPage />)
  // Act
  fireEvent.click(face('Event B', '6'))
  // Assert
  expect(face('Event B', '6').getAttribute('aria-pressed')).toBe('false')
  expect(within(screen.getByRole('list', { name: 'Sample space' })).getAllByRole('listitem')[5].textContent).toBe('6A')
  expect(stepsTex()).toContain('\\text{Mutually exclusive}')
  expect(stepsTex()).toContain('\\text{Not independent}')
})

test('explains that P(A | B) is not defined when B is empty', () => {
  // Arrange
  render(<ProbabilityPage />)
  // Act
  fireEvent.click(face('Event B', '5'))
  fireEvent.click(face('Event B', '6'))
  // Assert
  expect(stepsTex()).toContain('P(A \\mid B) \\text{ is not defined}')
})

test('has no accessibility violations', async () => {
  // Arrange
  const { container } = render(<ProbabilityPage />)
  // Act
  const results = await axe(container)
  // Assert
  expect(results).toHaveNoViolations()
})
