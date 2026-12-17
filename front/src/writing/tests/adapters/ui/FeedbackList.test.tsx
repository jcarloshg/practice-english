// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { FeedbackList } from '../../../adapters/ui/FeedbackList'

expect.extend(matchers)
afterEach(cleanup)

test('shows each point of the feedback as a list item', () => {
  // Arrange / Act
  render(<FeedbackList text={'- Use past simple\n- Check the article'} />)
  // Assert
  const items = within(screen.getByRole('list')).getAllByRole('listitem')
  expect(items.map((item) => item.textContent)).toEqual(['Use past simple', 'Check the article'])
})

test('shows an old one-line feedback as a single bullet', () => {
  // Arrange / Act
  render(<FeedbackList text="Use the present perfect." />)
  // Assert
  expect(screen.getAllByRole('listitem')).toHaveLength(1)
})

test('has no accessibility violations', async () => {
  // Arrange
  const { container } = render(<FeedbackList text={'- a\n- ' + 'b'.repeat(300)} />)
  // Act / Assert
  expect(await axe(container)).toHaveNoViolations()
})
