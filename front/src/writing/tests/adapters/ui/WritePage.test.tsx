// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, expect, test } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { createWrapper } from '../../../../tests/query-test-utils'
import { WritePage } from '../../../adapters/ui/WritePage'
import { writingError } from '../../../domain/errors'
import type { Conversation } from '../../../domain/writing'
import { createFakeWriting } from '../../fake-writing-gateway'

expect.extend(matchers)
afterEach(cleanup)

const saved = (over: Partial<Conversation> = {}): Conversation => ({
  id: 5,
  grammar: 'present perfect',
  sentences: [{ id: 50, text: 'Yo he vivido aquí.', passed: false, attempts: [] }],
  ...over,
})

function renderPage(fake = createFakeWriting(), initialSession?: number) {
  function Harness() {
    const [session, setSession] = useState<number | undefined>(initialSession ?? fake.latestId())
    return <WritePage sessionId={session} onOpenSession={setSession} onClearSession={() => setSession(undefined)} onBack={() => {}} />
  }
  const Wrapper = createWrapper({ writing: fake.useCases })
  const view = render(
    <Wrapper>
      <Harness />
    </Wrapper>,
  )
  return { fake, ...view }
}

const userEvent = {
  type: async (element: HTMLElement, text: string) => fireEvent.change(element, { target: { value: text } }),
  click: async (element: HTMLElement) => fireEvent.click(element),
}

// The reveal button of a right answer (aria-expanded) is not an action of the page.
const buttonNames = () =>
  screen
    .getAllByRole('button')
    .filter((b) => !b.hasAttribute('aria-expanded'))
    .map((b) => b.textContent)

test('with nothing saved it explains the page and offers one labelled field and one primary action', async () => {
  // Arrange / Act
  renderPage()
  // Assert
  expect(await screen.findByRole('heading', { name: 'Practice a grammar topic' })).toBeTruthy()
  expect(screen.getByRole('heading', { name: 'Write', level: 1 })).toBeTruthy()
  expect(screen.getByLabelText('Grammar to practice')).toBeTruthy()
  expect(buttonNames()).toEqual(['Start practice'])
})

test('shows a skeleton while the saved practice loads', () => {
  // Arrange
  const fake = createFakeWriting({ saved: [saved()] })
  fake.hold('getLatestConversation')
  // Act
  renderPage(fake)
  // Assert
  expect(screen.getByRole('status', { name: 'Loading your practice' })).toBeTruthy()
})

test('an empty grammar shows an inline error and sends nothing', async () => {
  // Arrange
  const { fake } = renderPage()
  await screen.findByLabelText('Grammar to practice')
  // Act
  await userEvent.click(screen.getByRole('button', { name: 'Start practice' }))
  // Assert
  expect((await screen.findByRole('alert')).textContent).toContain('Write the grammar you want to practice.')
  expect(fake.gateway.startPractice).not.toHaveBeenCalled()
  expect(screen.getByLabelText('Grammar to practice').getAttribute('aria-invalid')).toBe('true')
})

test('while the model works the button is disabled and a status is announced', async () => {
  // Arrange
  const fake = createFakeWriting()
  const release = fake.hold('startPractice')
  renderPage(fake)
  await userEvent.type(await screen.findByLabelText('Grammar to practice'), 'future')
  // Act
  await userEvent.click(screen.getByRole('button', { name: 'Start practice' }))
  // Assert
  const busy = await screen.findByRole('button', { name: 'Thinking…' })
  expect(busy.hasAttribute('disabled')).toBe(true)
  expect(screen.getByRole('status').textContent).toContain('The AI is working on it')
  await act(async () => release())
  await screen.findByText('Frase 1')
})

test('starting a practice shows the Spanish sentence and the English answer field', async () => {
  // Arrange
  const { fake } = renderPage()
  await userEvent.type(await screen.findByLabelText('Grammar to practice'), '  future ')
  // Act
  await userEvent.click(screen.getByRole('button', { name: 'Start practice' }))
  // Assert
  expect(await screen.findByText('Frase 1')).toBeTruthy()
  expect(screen.getByText('Grammar: future')).toBeTruthy()
  expect(screen.getByLabelText('Your English translation')).toBeTruthy()
  expect(fake.gateway.startPractice).toHaveBeenCalledWith('future', 'llama3.2:3b')
})

test('an attempt shows the score as text with a mark, the feedback, and returns focus to a cleared field', async () => {
  // Arrange
  renderPage(createFakeWriting({ saved: [saved()], scores: [62] }))
  const field = await screen.findByLabelText('Your English translation')
  await userEvent.type(field, 'I live here')
  // Act
  await userEvent.click(screen.getByRole('button', { name: 'Check my answer' }))
  // Assert
  expect(await screen.findByText('62 / 100')).toBeTruthy()
  expect(screen.getByText('Not yet: 28 points to go')).toBeTruthy()
  expect(screen.getByText('Feedback for "I live here"')).toBeTruthy()
  await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Your English translation')))
  expect((screen.getByLabelText('Your English translation') as HTMLTextAreaElement).value).toBe('')
})

test('three attempts stay visible in order', async () => {
  // Arrange
  renderPage(createFakeWriting({ saved: [saved()], scores: [40, 60, 80] }))
  // Act
  for (const text of ['first', 'second', 'third']) {
    await userEvent.type(await screen.findByLabelText('Your English translation'), text)
    await userEvent.click(screen.getByRole('button', { name: 'Check my answer' }))
    await screen.findByText(`Feedback for "${text}"`)
  }
  // Assert
  const list = screen.getByRole('list', { name: 'Your practice' })
  const text = list.textContent ?? ''
  expect(text.indexOf('first')).toBeLessThan(text.indexOf('second'))
  expect(text.indexOf('second')).toBeLessThan(text.indexOf('third'))
  expect(screen.getAllByText(/\/ 100/)).toHaveLength(3)
})

test('an empty answer shows an inline error', async () => {
  // Arrange
  const { fake } = renderPage(createFakeWriting({ saved: [saved()] }))
  await screen.findByLabelText('Your English translation')
  // Act
  await userEvent.click(screen.getByRole('button', { name: 'Check my answer' }))
  // Assert
  expect((await screen.findByRole('alert')).textContent).toContain('Write your English translation.')
  expect(fake.gateway.submitAttempt).not.toHaveBeenCalled()
})

test('a score of 90 or more shows success and replaces the field with the next actions', async () => {
  // Arrange
  renderPage(createFakeWriting({ saved: [saved()], scores: [92] }))
  await userEvent.type(await screen.findByLabelText('Your English translation'), 'I have lived here')
  // Act
  await userEvent.click(screen.getByRole('button', { name: 'Check my answer' }))
  // Assert
  expect(await screen.findByText('Passed')).toBeTruthy()
  expect(screen.getByText(/You passed with 92 out of 100/)).toBeTruthy()
  expect(screen.queryByLabelText('Your English translation')).toBeNull()
  expect(buttonNames()).toEqual(['Practice another sentence', 'Change grammar'])
})

test('practice another sentence adds a new sentence on the same grammar', async () => {
  // Arrange
  const { fake } = renderPage(createFakeWriting({ saved: [saved({ sentences: [{ id: 50, text: 'Uno', passed: true, attempts: [{ id: 1, answer: 'One', score: 95, feedback: 'f', rightAnswer: null, passed: true }] }] })] }))
  // Act
  await userEvent.click(await screen.findByRole('button', { name: 'Practice another sentence' }))
  // Assert
  expect(await screen.findByText('Frase 2')).toBeTruthy()
  expect(fake.gateway.newSentence).toHaveBeenCalledWith(5, 'llama3.2:3b')
  expect(screen.getByLabelText('Your English translation')).toBeTruthy()
})

test('change grammar starts a new practice and can go back', async () => {
  // Arrange
  const { fake } = renderPage(createFakeWriting({ saved: [saved()] }))
  await userEvent.click(await screen.findByRole('button', { name: 'Change grammar' }))
  // Act / Assert
  expect(buttonNames()).toEqual(['Start practice', 'Back to my practice'])
  await userEvent.type(screen.getByLabelText('Grammar to practice'), 'conditionals')
  await userEvent.click(screen.getByRole('button', { name: 'Start practice' }))
  expect(await screen.findByText('Grammar: conditionals')).toBeTruthy()
  expect(fake.gateway.startPractice).toHaveBeenCalledWith('conditionals', 'llama3.2:3b')
})

test('a model error on the first sentence shows a plain message, keeps the text, and retries on the saved session', async () => {
  // Arrange
  const fake = createFakeWriting()
  fake.failNext('startPractice', writingError('model-unavailable', 100))
  renderPage(fake)
  await userEvent.type(await screen.findByLabelText('Grammar to practice'), 'future')
  // Act
  await userEvent.click(screen.getByRole('button', { name: 'Start practice' }))
  // Assert
  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toContain('The AI model is not available')
  expect((screen.getByLabelText('Grammar to practice') as HTMLInputElement).value).toBe('future')
  // Act
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
  // Assert
  expect(await screen.findByText('Frase 1')).toBeTruthy()
  expect(fake.gateway.startPractice).toHaveBeenCalledTimes(1)
  expect(fake.gateway.newSentence).toHaveBeenCalledWith(100, 'llama3.2:3b')
})

test('a model error on an answer keeps the typed text and shows no raw error', async () => {
  // Arrange
  const fake = createFakeWriting({ saved: [saved()] })
  fake.failNext('submitAttempt', new TypeError('RAW boom'))
  renderPage(fake)
  await userEvent.type(await screen.findByLabelText('Your English translation'), 'I live here')
  // Act
  await userEvent.click(screen.getByRole('button', { name: 'Check my answer' }))
  // Assert
  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toContain('Could not reach the server')
  expect(document.body.textContent).not.toContain('RAW')
  expect((screen.getByLabelText('Your English translation') as HTMLTextAreaElement).value).toBe('I live here')
})

test('an unknown ?session shows a not-found message with a way to start again', async () => {
  // Arrange
  const { fake } = renderPage(createFakeWriting({ saved: [saved()] }), 999)
  // Act
  expect(await screen.findByText('We could not find that practice')).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Start a new practice' }))
  // Assert: a new practice starts, the saved one is not resumed
  expect(await screen.findByRole('heading', { name: 'Practice a grammar topic' })).toBeTruthy()
  expect(fake.gateway.getLatestConversation).not.toHaveBeenCalled()
})

test('resumes a saved practice with all its attempts', async () => {
  // Arrange
  const attempt = { id: 1, answer: 'I live here', score: 50, feedback: 'Use the present perfect.', rightAnswer: null, passed: false }
  // Act
  renderPage(createFakeWriting({ saved: [saved({ sentences: [{ id: 50, text: 'Yo he vivido aquí.', passed: false, attempts: [attempt] }] })] }))
  // Assert
  expect(await screen.findByText('Yo he vivido aquí.')).toBeTruthy()
  expect(screen.getByText('I live here')).toBeTruthy()
  expect(screen.getByText('50 / 100')).toBeTruthy()
  expect(screen.getByLabelText('Your English translation')).toBeTruthy()
})

test('a session without a sentence offers to get one', async () => {
  // Arrange
  const { fake } = renderPage(createFakeWriting({ saved: [saved({ sentences: [] })] }))
  // Act
  await userEvent.click(await screen.findByRole('button', { name: 'Get a sentence' }))
  // Assert
  expect(await screen.findByText('Frase 1')).toBeTruthy()
  expect(fake.gateway.newSentence).toHaveBeenCalledWith(5, 'llama3.2:3b')
})

test('a failing load shows a message and retries', async () => {
  // Arrange
  const fake = createFakeWriting({ saved: [saved()] })
  fake.failNext('getConversation', writingError('network'))
  renderPage(fake)
  // Act
  await userEvent.click(await screen.findByRole('button', { name: 'Try again' }))
  // Assert
  expect(await screen.findByText('Grammar: present perfect')).toBeTruthy()
})

test('keyboard only: the DOM order is the tab order, with the field before the primary action and no positive tabindex', async () => {
  // Arrange
  const { container } = renderPage(createFakeWriting({ saved: [saved()] }))
  await screen.findByLabelText('Your English translation')
  // Act
  const focusable = [...container.querySelectorAll<HTMLElement>('input, textarea, button, a[href], [tabindex]')]
  // Assert
  expect(focusable.map((el) => (el.tagName === 'TEXTAREA' ? 'field' : el.textContent))).toEqual(['Back to my sentences', 'field', 'Check my answer', 'Change grammar'])
  expect(focusable.every((el) => Number(el.getAttribute('tabindex') ?? 0) <= 0)).toBe(true)
})

test('has no accessibility violations in the empty, answering, error and passed states', async () => {
  // Arrange / Act / Assert
  const empty = renderPage()
  await screen.findByLabelText('Grammar to practice')
  expect(await axe(empty.container)).toHaveNoViolations()
  cleanup()

  const answering = renderPage(createFakeWriting({ saved: [saved()] }))
  await screen.findByLabelText('Your English translation')
  expect(await axe(answering.container)).toHaveNoViolations()
  fireEvent.click(screen.getByRole('button', { name: 'Check my answer' }))
  await screen.findByRole('alert')
  expect(await axe(answering.container)).toHaveNoViolations()
  cleanup()

  const passed = renderPage(createFakeWriting({ saved: [saved({ sentences: [{ id: 50, text: 'Uno', passed: true, attempts: [{ id: 1, answer: 'One', score: 95, feedback: 'Great.', rightAnswer: null, passed: true }] }] })] }))
  await screen.findByText('Passed')
  expect(await axe(passed.container)).toHaveNoViolations()
})

test('the header has a link back to the list of sentences', async () => {
  // Arrange
  let back = 0
  const fake = createFakeWriting({ saved: [saved()] })
  const Wrapper = createWrapper({ writing: fake.useCases })
  render(
    <Wrapper>
      <WritePage sessionId={5} onOpenSession={() => {}} onClearSession={() => {}} onBack={() => back++} />
    </Wrapper>,
  )
  // Act
  fireEvent.click(await screen.findByRole('link', { name: 'Back to my sentences' }))
  // Assert
  expect(back).toBe(1)
})

const twoSentences = (): Conversation =>
  saved({
    sentences: [
      { id: 50, text: 'Primera frase.', passed: true, attempts: [{ id: 1, answer: 'First', score: 95, feedback: 'Great.', rightAnswer: null, passed: true }] },
      { id: 51, text: 'Segunda frase.', passed: false, attempts: [{ id: 2, answer: 'Second', score: 40, feedback: 'Fix it.', rightAnswer: null, passed: false }] },
    ],
  })

test('the sticky region holds the back link, the title and the newest sentence', async () => {
  // Arrange / Act
  renderPage(createFakeWriting({ saved: [twoSentences()] }))
  // Assert
  await screen.findByText('Segunda frase.')
  const header = screen.getByRole('heading', { name: 'Write', level: 1 }).closest('header')!
  expect(header.className).toContain('sticky')
  expect(header.className).toContain('top-0')
  expect(header.className).toContain('max-h-[40vh]')
  expect(header.querySelector('a')?.textContent).toBe('Back to my sentences')
  expect(header.textContent).toContain('Segunda frase.')
  expect(header.textContent).not.toContain('Primera frase.')
})

test('the pinned sentence is read once and older sentences keep their place in the list', async () => {
  // Arrange / Act
  renderPage(createFakeWriting({ saved: [twoSentences()] }))
  // Assert
  await screen.findByText('Segunda frase.')
  expect(screen.getAllByText('Segunda frase.')).toHaveLength(1)
  const list = screen.getByRole('list', { name: 'Your practice' })
  expect(within(list).getByText('Primera frase.')).toBeTruthy()
  expect(within(list).getByText('Fix it.')).toBeTruthy()
  expect(within(list).queryByText('Segunda frase.')).toBeNull()
})

test('with no sentence yet the sticky region holds only the header', async () => {
  // Arrange / Act
  renderPage()
  // Assert
  const header = (await screen.findByRole('heading', { name: 'Write', level: 1 })).closest('header')!
  expect(header.className).toContain('sticky')
  expect(within(header).queryByText('Spanish sentence')).toBeNull()
})

test('a new sentence replaces the pinned one', async () => {
  // Arrange
  renderPage(createFakeWriting({ saved: [saved({ sentences: [{ id: 50, text: 'Yo he vivido aquí.', passed: true, attempts: [{ id: 1, answer: 'I', score: 95, feedback: 'ok', rightAnswer: null, passed: true }] }] })] }))
  await screen.findByText('Yo he vivido aquí.')
  const header = screen.getByRole('heading', { name: 'Write', level: 1 }).closest('header')!
  expect(header.textContent).toContain('Yo he vivido aquí.')
  // Act
  await userEvent.click(screen.getByRole('button', { name: 'Practice another sentence' }))
  // Assert
  await waitFor(() => expect(header.textContent).toContain('Frase 2'))
  expect(header.textContent).not.toContain('Yo he vivido aquí.')
})

test('the right answer shows in the chat after an attempt', async () => {
  // Arrange
  renderPage(createFakeWriting({ saved: [saved()] }))
  await userEvent.type(await screen.findByLabelText('Your English translation'), 'I live here')
  // Act
  await userEvent.click(screen.getByRole('button', { name: 'Check my answer' }))
  // Assert
  expect(await screen.findByText('Right answer')).toBeTruthy()
  expect(screen.getByText('Right: I live here')).toBeTruthy()
})

const pickModel = async (name: string) => {
  const select = await screen.findByRole('combobox', { name: 'AI model' })
  fireEvent.change(select, { target: { value: name } })
}

test('the chosen model is used to start, check the answer and ask for another', async () => {
  // Arrange
  const { fake } = renderPage(createFakeWriting({ scores: [95] }))
  await pickModel('gemma4:12b')
  await userEvent.type(screen.getByLabelText('Grammar to practice'), 'future')
  // Act
  await userEvent.click(screen.getByRole('button', { name: 'Start practice' }))
  await userEvent.type(await screen.findByLabelText('Your English translation'), 'I will go')
  await userEvent.click(screen.getByRole('button', { name: 'Check my answer' }))
  await userEvent.click(await screen.findByRole('button', { name: 'Practice another sentence' }))
  // Assert
  await waitFor(() => expect(fake.gateway.newSentence).toHaveBeenCalledWith(100, 'gemma4:12b'))
  expect(fake.gateway.startPractice).toHaveBeenCalledWith('future', 'gemma4:12b')
  expect(fake.gateway.submitAttempt).toHaveBeenCalledWith(expect.any(Number), 'I will go', 'gemma4:12b')
  expect(fake.preferred()).toBe('gemma4:12b')
})

test('a rejected model shows a plain message and reloads the list', async () => {
  // Arrange
  const fake = createFakeWriting({ saved: [saved()], preferred: 'gemma4:12b' })
  renderPage(fake, 5)
  await userEvent.type(await screen.findByLabelText('Your English translation'), 'I lived')
  await screen.findByRole('combobox', { name: 'AI model' })
  fake.setModels({ models: ['llama3.2:3b'], defaultModel: 'llama3.2:3b' })
  fake.failNext('submitAttempt', writingError('model-not-enabled'))
  // Act
  await userEvent.click(screen.getByRole('button', { name: 'Check my answer' }))
  // Assert
  expect((await screen.findByRole('alert')).textContent).toContain('That model is not available')
  await waitFor(() => expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['llama3.2:3b']))
})
