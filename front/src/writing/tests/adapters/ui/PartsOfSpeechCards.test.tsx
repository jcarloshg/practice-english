// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { PartsOfSpeechCards } from '../../../adapters/ui/PartsOfSpeechCards'

expect.extend(matchers)
afterEach(cleanup)

test('shows one link card for each of the nine parts, in table order', () => {
  // Arrange / Act
  render(<PartsOfSpeechCards onOpen={() => {}} />)
  // Assert
  const cards = within(screen.getByRole('list')).getAllByRole('link')
  expect(cards).toHaveLength(9)
  expect(cards[2].getAttribute('href')).toBe('/write/practice?parts=verbs')
  expect(screen.getByRole('link', { name: 'Verbs' })).toBeTruthy()
})

test('a card shows the analogy and at most three examples', () => {
  // Arrange / Act
  render(<PartsOfSpeechCards onOpen={() => {}} />)
  // Assert
  const card = screen.getByRole('link', { name: 'Nouns' })
  expect(card.textContent).toContain('Objects / Data Types')
  expect(card.textContent).toContain('Examples: server, pipeline, latency')
  expect(card.textContent).not.toContain('Adrian')
})

test('a plain click opens that part; a modified click is left to the browser', () => {
  // Arrange
  const onOpen = vi.fn()
  render(<PartsOfSpeechCards onOpen={onOpen} />)
  const link = screen.getByRole('link', { name: 'Verbs' })
  // Act
  fireEvent.click(link, { ctrlKey: true })
  fireEvent.click(link)
  // Assert
  expect(onOpen).toHaveBeenCalledTimes(1)
  expect(onOpen).toHaveBeenCalledWith('verbs')
})

test('has no accessibility violations', async () => {
  // Arrange
  const { container } = render(<PartsOfSpeechCards onOpen={() => {}} />)
  // Act
  const results = await axe(container)
  // Assert
  expect(results).toHaveNoViolations()
})
