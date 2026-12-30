// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { BernoulliExample } from '../../../adapters/ui/BernoulliExample'

expect.extend(matchers)
afterEach(cleanup)

test('runs trials, clears them when p changes, and resets', () => {
  // Arrange
  render(<BernoulliExample />)
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Run 100 trials' }))
  // Assert
  expect(screen.getByRole('status').textContent).toContain('in 100 trials')
  fireEvent.keyDown(screen.getByRole('slider'), { key: 'End' })
  expect(screen.getByRole('status').textContent).toContain('No trials yet')
  fireEvent.click(screen.getByRole('button', { name: 'Run 1 trial' }))
  expect(screen.getByRole('status').textContent).toContain('1 success in 1 trial')
  fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
  expect(screen.getByRole('status').textContent).toContain('No trials yet')
})

test('has no accessibility violations', async () => {
  // Arrange
  const { container } = render(<BernoulliExample />)
  // Act
  const results = await axe(container)
  // Assert
  expect(results).toHaveNoViolations()
})
