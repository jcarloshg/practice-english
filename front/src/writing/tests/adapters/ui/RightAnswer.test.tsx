// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { RightAnswer } from '../../../adapters/ui/RightAnswer'

expect.extend(matchers)
afterEach(cleanup)

const TEXT = 'I have lived here since 2020.'
const textEl = () => screen.getByText(TEXT)

test('starts blurred: the text is in the page, the state is written, and the button is collapsed', () => {
  // Arrange / Act
  render(<RightAnswer text={TEXT} />)
  // Assert
  expect(textEl().className).toContain('blur-sm')
  expect(screen.getByText('Hidden')).toBeTruthy()
  const button = screen.getByRole('button')
  expect(button.getAttribute('aria-expanded')).toBe('false')
  expect(button.getAttribute('aria-describedby')).toBeTruthy()
})

test('a click removes the blur', async () => {
  // Arrange
  render(<RightAnswer text={TEXT} />)
  // Act
  fireEvent.click(screen.getByRole('button'))
  // Assert
  expect(textEl().className).not.toContain('blur')
  expect(screen.getByText('Shown')).toBeTruthy()
  expect(screen.getByRole('button').getAttribute('aria-expanded')).toBe('true')
})

test('the button is a native button, so Enter and Space activate it with a click', () => {
  // Arrange
  render(<RightAnswer text={TEXT} />)
  // Act / Assert
  const button = screen.getByRole('button')
  expect(button.tagName).toBe('BUTTON')
  expect(button.getAttribute('type')).toBe('button')
})

test('revealing one right answer leaves the other blurred', async () => {
  // Arrange
  render(
    <>
      <RightAnswer text="First answer." />
      <RightAnswer text="Second answer." />
    </>,
  )
  // Act
  fireEvent.click(screen.getAllByRole('button')[0])
  // Assert
  expect(screen.getByText('First answer.').className).not.toContain('blur')
  expect(screen.getByText('Second answer.').className).toContain('blur-sm')
})

test('focusing the blurred answer shows the tooltip, and Escape closes it', async () => {
  // Arrange
  render(<RightAnswer text={TEXT} />)
  // Act
  act(() => screen.getByRole('button').focus())
  // Assert
  expect((await screen.findAllByText(/Click or press Enter to show/))[0]).toBeTruthy()
  fireEvent.keyDown(screen.getByRole('button'), { key: 'Escape' })
  expect(screen.queryAllByRole('tooltip')).toHaveLength(0)
})

test('has no accessibility violations hidden or shown, and no transition on the blur', async () => {
  // Arrange
  const { container } = render(<RightAnswer text={TEXT} />)
  // Act / Assert
  expect(await axe(container)).toHaveNoViolations()
  expect(textEl().className).not.toContain('transition')
  fireEvent.click(screen.getByRole('button'))
  expect(await axe(container)).toHaveNoViolations()
})
