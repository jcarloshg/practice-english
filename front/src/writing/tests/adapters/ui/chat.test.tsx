// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { Composer } from '../../../adapters/ui/Composer'
import { Conversation } from '../../../adapters/ui/Conversation'
import { createWrapper } from '../../../../tests/query-test-utils'
import { WritePage } from '../../../adapters/ui/WritePage'
import type { Conversation as ConversationData } from '../../../domain/writing'
import { createFakeWriting } from '../../fake-writing-gateway'

expect.extend(matchers)
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const box = (over: Partial<Parameters<typeof Composer>[0]> = {}) => {
  const onSubmit = vi.fn()
  render(
    <Composer label="Answer" hint="Hint." multiline value="I live here" onChange={() => {}} primaryLabel="Send it" pending={false} pendingLabel="Wait" onSubmit={onSubmit} {...over} />,
  )
  return { onSubmit, field: screen.getByLabelText('Answer') }
}

test('Enter sends the answer and Shift+Enter does not', () => {
  // Arrange
  const { onSubmit, field } = box()
  // Act
  fireEvent.keyDown(field, { key: 'Enter', shiftKey: true })
  // Assert
  expect(onSubmit).not.toHaveBeenCalled()
  // Act
  fireEvent.keyDown(field, { key: 'Enter' })
  // Assert
  expect(onSubmit).toHaveBeenCalledTimes(1)
})

test('Enter does nothing on an empty box, while pending, or while composing text', () => {
  // Arrange / Act / Assert
  const empty = box({ value: '  ' })
  fireEvent.keyDown(empty.field, { key: 'Enter' })
  expect(empty.onSubmit).not.toHaveBeenCalled()
  cleanup()
  const busy = box({ pending: true })
  fireEvent.keyDown(busy.field, { key: 'Enter' })
  expect(busy.onSubmit).not.toHaveBeenCalled()
  cleanup()
  const composing = box()
  fireEvent.keyDown(composing.field, { key: 'Enter', isComposing: true })
  expect(composing.onSubmit).not.toHaveBeenCalled()
})

test('the key hint is linked to the field and the send button is the only primary button', () => {
  // Arrange / Act
  const { field } = box()
  // Assert
  const hint = screen.getByText(/Press Enter to send, Shift\+Enter for a new line/)
  expect(field.getAttribute('aria-describedby')).toContain(hint.id)
  expect(screen.getAllByRole('button')).toHaveLength(1)
  expect(screen.getByRole('button', { name: 'Send it' })).toBeTruthy()
})

const data: ConversationData = {
  id: 1,
  grammar: 'past',
  sentences: [{ id: 1, text: 'Ayer comí.', passed: false, attempts: [{ id: 1, answer: 'I ate', score: 50, feedback: 'Ok', rightAnswer: null, passed: false }] }],
}

test('a typing bubble ends the thread while the AI works and is gone afterwards', () => {
  // Arrange / Act
  const { rerender } = render(<Conversation conversation={data} pending />)
  // Assert
  expect(screen.getByRole('status').textContent).toContain('The tutor is writing…')
  // Act
  rerender(<Conversation conversation={data} />)
  // Assert
  expect(screen.queryByRole('status')).toBeNull()
})

function stubScroll() {
  const scroll = vi.fn()
  Element.prototype.scrollIntoView = scroll
  return scroll
}

test('the newest message scrolls into view, and a reader who scrolled up is left alone', () => {
  // Arrange
  const scroll = stubScroll()
  const next: ConversationData = { ...data, sentences: [{ ...data.sentences[0], attempts: [...data.sentences[0].attempts, { id: 2, answer: 'I eat', score: 40, feedback: 'No', rightAnswer: null, passed: false }] }] }
  const { rerender } = render(<Conversation conversation={data} />)
  expect(scroll).toHaveBeenCalledTimes(1)
  // Act: near the bottom (jsdom reports 0 heights), so it follows
  rerender(<Conversation conversation={next} />)
  expect(scroll).toHaveBeenCalledTimes(2)
  // Act: the reader scrolls far up
  Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 5000 })
  act(() => {
    window.dispatchEvent(new Event('scroll'))
  })
  rerender(<Conversation conversation={data} pending />)
  // Assert
  expect(scroll).toHaveBeenCalledTimes(2)
  Reflect.deleteProperty(document.documentElement, 'scrollHeight')
})

test('reduced motion scrolls without animation', () => {
  // Arrange
  const scroll = stubScroll()
  window.matchMedia = ((query: string) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
  const { rerender } = render(<Conversation conversation={data} />)
  // Act
  rerender(<Conversation conversation={data} pending />)
  // Assert
  expect(scroll).toHaveBeenLastCalledWith({ block: 'end', behavior: 'auto' })
})

test('the message box is docked at the bottom and the header stays at the top', async () => {
  // Arrange
  const fake = createFakeWriting({ saved: [{ id: 5, grammar: 'present perfect', sentences: [{ id: 50, text: 'Yo he vivido aquí.', passed: false, attempts: [] }] }] })
  const Wrapper = createWrapper({ writing: fake.useCases })
  // Act
  const { container } = render(
    <Wrapper>
      <WritePage sessionId={5} onOpenSession={() => {}} onClearSession={() => {}} onBack={() => {}} />
    </Wrapper>,
  )
  const field = await screen.findByLabelText('Your English translation')
  // Assert
  expect(field.closest('div.sticky')!.className).toContain('bottom-0')
  expect(container.querySelector('header')!.className).toContain('top-0')
  expect(await axe(container)).toHaveNoViolations()
})
