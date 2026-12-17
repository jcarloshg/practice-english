// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { AttemptMessage } from '../../../adapters/ui/AttemptMessage'
import type { Attempt } from '../../../domain/writing'

expect.extend(matchers)
afterEach(cleanup)

const attempt = (over: Partial<Attempt> = {}): Attempt => ({
  id: 1,
  answer: 'I live here since 2020',
  score: 62,
  feedback: 'Use the present perfect.',
  rightAnswer: 'I have lived here since 2020.',
  passed: false,
  ...over,
})

const renderAttempt = (a: Attempt) =>
  render(
    <ul>
      <AttemptMessage attempt={a} />
    </ul>,
  )

test('shows the right answer in its own labelled block after the feedback, in English', () => {
  // Arrange / Act
  renderAttempt(attempt())
  // Assert
  const block = screen.getByText('Right answer').parentElement!
  const text = within(block).getByText('I have lived here since 2020.')
  expect(text.getAttribute('lang')).toBe('en')
  const feedback = screen.getByText('Use the present perfect.')
  expect(feedback.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

test('shows no right answer label for an attempt saved without one', () => {
  // Arrange / Act
  renderAttempt(attempt({ rightAnswer: null }))
  // Assert
  expect(screen.queryByText('Right answer')).toBeNull()
  expect(screen.getByText('Use the present perfect.')).toBeTruthy()
})

test('a passed attempt shows the right answer too', () => {
  // Arrange / Act
  renderAttempt(attempt({ score: 95, passed: true }))
  // Assert
  expect(screen.getByText('Passed')).toBeTruthy()
  expect(screen.getByText('Right answer')).toBeTruthy()
})

test('has no accessibility violations with and without the right answer', async () => {
  // Arrange
  const withBlock = renderAttempt(attempt())
  // Act / Assert
  expect(await axe(withBlock.container)).toHaveNoViolations()
  cleanup()
  const without = renderAttempt(attempt({ rightAnswer: null }))
  expect(await axe(without.container)).toHaveNoViolations()
})

test('shows the learner answer as a "You" message, then the tutor result in that order', () => {
  // Arrange / Act
  renderAttempt(attempt())
  // Assert
  const answer = screen.getByText('I live here since 2020')
  expect(answer.getAttribute('lang')).toBe('en')
  expect(within(answer.closest('li')!).getByText('You')).toBeTruthy()
  const tutor = screen.getByText('Use the present perfect.').closest('ul')!.closest('li')!
  expect(within(tutor).getByText('Tutor')).toBeTruthy()
  expect(answer.compareDocumentPosition(tutor) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

test('the sides differ by alignment and the score keeps its mark and words', () => {
  // Arrange / Act
  renderAttempt(attempt())
  // Assert
  expect(screen.getByText('I live here since 2020').closest('li')!.className).toContain('self-end')
  expect(screen.getByText('Use the present perfect.').closest('ul')!.closest('li')!.className).toContain('self-start')
  expect(screen.getByText('62 / 100')).toBeTruthy()
  expect(screen.getByText('Not yet: 28 points to go')).toBeTruthy()
})
