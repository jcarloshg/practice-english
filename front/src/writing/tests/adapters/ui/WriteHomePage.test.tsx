// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { createWrapper } from '../../../../tests/query-test-utils'
import { WriteHomePage } from '../../../adapters/ui/WriteHomePage'
import { writingError } from '../../../domain/errors'
import type { Conversation } from '../../../domain/writing'
import { createFakeWriting } from '../../fake-writing-gateway'

expect.extend(matchers)
afterEach(cleanup)

const attempt = (score: number) => ({ id: score, answer: 'a', score, feedback: 'f', rightAnswer: null, passed: score >= 90 })
const sessions: Conversation[] = [
  { id: 1, grammar: 'past simple', sentences: [{ id: 10, text: 'Ayer comí pasta.', passed: false, attempts: [] }] },
  { id: 2, grammar: 'present perfect', sentences: [{ id: 20, text: 'He vivido aquí.', passed: true, attempts: [attempt(62), attempt(93)] }] },
]

function renderHome(fake = createFakeWriting({ saved: sessions })) {
  const onNewPractice = vi.fn()
  const onOpenSession = vi.fn()
  const onOpenPart = vi.fn()
  const Wrapper = createWrapper({ writing: fake.useCases })
  const view = render(
    <Wrapper>
      <WriteHomePage onNewPractice={onNewPractice} onOpenSession={onOpenSession} onOpenPart={onOpenPart} />
    </Wrapper>,
  )
  return { fake, onNewPractice, onOpenSession, onOpenPart, ...view }
}

test('shows the header, one primary action and the rows newest first', async () => {
  // Arrange / Act
  renderHome()
  // Assert
  expect(screen.getByRole('heading', { name: 'Write', level: 1 })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'New practice' })).toBeTruthy()
  const rows = (await screen.findAllByRole('row')).slice(1)
  expect(rows.map((row) => within(row).getByText(/Ayer|He vivido/).textContent)).toEqual(['He vivido aquí.', 'Ayer comí pasta.'])
})

test('the table has named columns and the sentence is the row header', async () => {
  // Arrange / Act
  renderHome()
  // Assert
  const table = await screen.findByRole('table', { name: 'Practiced sentences, 2' })
  expect(within(table).getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Sentence', 'Status', 'Best score', 'Attempts', 'Model', 'Date'])
  expect(within(table).getByRole('rowheader', { name: /He vivido aquí\./ })).toBeTruthy()
})

test('a row shows state text, best score, attempts and the model in words', async () => {
  // Arrange / Act
  renderHome()
  // Assert
  const passed = within((await screen.findByText('He vivido aquí.')).closest('tr')!)
  expect(passed.getByText('Passed')).toBeTruthy()
  expect(passed.getByText('93 / 100')).toBeTruthy()
  expect(passed.getByText('2')).toBeTruthy()
  expect(passed.getByText('Unknown model')).toBeTruthy()
  const pending = within(screen.getByText('Ayer comí pasta.').closest('tr')!)
  expect(pending.getByText('Pending')).toBeTruthy()
  expect(pending.getByText('No score yet')).toBeTruthy()
})

test('a plain click on a row opens its practice and keeps a real link address', async () => {
  // Arrange
  const { onOpenSession } = renderHome()
  const link = (await screen.findByText('Ayer comí pasta.')).closest('a')!
  // Act
  fireEvent.click(link)
  // Assert
  expect(link.getAttribute('href')).toBe('/write/practice?session=1')
  expect(onOpenSession).toHaveBeenCalledWith(1)
})

test('a modified click leaves the browser to open the link', async () => {
  // Arrange
  const { onOpenSession } = renderHome()
  const link = (await screen.findByText('Ayer comí pasta.')).closest('a')!
  // Act
  fireEvent.click(link, { ctrlKey: true })
  // Assert
  expect(onOpenSession).not.toHaveBeenCalled()
})

test('New practice goes to the practice page', async () => {
  // Arrange
  const { onNewPractice } = renderHome()
  // Act
  fireEvent.click(screen.getByRole('link', { name: 'New practice' }))
  // Assert
  expect(onNewPractice).toHaveBeenCalledTimes(1)
})

test('shows a loading status first, then an empty state that explains the page', async () => {
  // Arrange
  const fake = createFakeWriting()
  const release = fake.hold('listSentences')
  renderHome(fake)
  // Assert loading
  expect(screen.getByRole('status', { name: 'Loading your sentences' })).toBeTruthy()
  // Act
  release()
  // Assert empty
  expect(await screen.findByRole('heading', { name: 'No sentences yet' })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'New practice' })).toBeTruthy()
})

test('an error shows a plain message and Try again loads the list', async () => {
  // Arrange
  const fake = createFakeWriting({ saved: sessions })
  fake.failNext('listSentences', writingError('network'))
  renderHome(fake)
  // Act
  const alert = await screen.findByRole('alert')
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  // Assert
  expect(alert.textContent).toContain('Could not reach the server')
  expect(await screen.findByText('He vivido aquí.')).toBeTruthy()
})

test('has no accessibility violations with rows and when empty', async () => {
  // Arrange
  const filled = renderHome()
  await screen.findByText('He vivido aquí.')
  // Act / Assert
  expect(await axe(filled.container)).toHaveNoViolations()
  cleanup()
  const empty = renderHome(createFakeWriting())
  await screen.findByRole('heading', { name: 'No sentences yet' })
  expect(await axe(empty.container)).toHaveNoViolations()
})

test('typing in the search keeps only the matching sentences and says how many', async () => {
  // Arrange
  renderHome()
  await screen.findByText('He vivido aquí.')
  // Act
  fireEvent.change(screen.getByRole('searchbox', { name: 'Search sentences' }), { target: { value: 'ayer' } })
  // Assert
  expect(screen.queryByText('He vivido aquí.')).toBeNull()
  expect(screen.getByText('Ayer comí pasta.')).toBeTruthy()
  expect(screen.getByText('Showing 1 of 2 sentences')).toBeTruthy()
})

test('the status filter shows only passed or pending sentences', async () => {
  // Arrange
  renderHome()
  await screen.findByText('He vivido aquí.')
  // Act
  fireEvent.change(screen.getByRole('combobox', { name: 'Status' }), { target: { value: 'passed' } })
  // Assert
  expect(screen.getByText('He vivido aquí.')).toBeTruthy()
  expect(screen.queryByText('Ayer comí pasta.')).toBeNull()
})

test('no match explains it and Clear filters brings every sentence back', async () => {
  // Arrange
  renderHome()
  await screen.findByText('He vivido aquí.')
  fireEvent.change(screen.getByRole('searchbox', { name: 'Search sentences' }), { target: { value: 'zzz' } })
  expect(screen.getByText('No sentence matches these filters')).toBeTruthy()
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  // Assert
  expect(screen.getByText('Showing 2 of 2 sentences')).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull()
})

test('remembers the chosen model for the next visit', async () => {
  // Arrange
  const first = renderHome()
  fireEvent.change(await screen.findByRole('combobox', { name: 'AI model' }), { target: { value: 'gemma4:12b' } })
  cleanup()
  // Act
  renderHome(first.fake)
  // Assert
  const select = (await screen.findByRole('combobox', { name: 'AI model' })) as HTMLSelectElement
  expect(select.value).toBe('gemma4:12b')
})

test('when the models cannot be listed the sentences still show and Reload models works', async () => {
  // Arrange
  const fake = createFakeWriting({ saved: sessions })
  fake.failNext('listModels', writingError('network'))
  renderHome(fake)
  // Act
  const reload = await screen.findByRole('button', { name: 'Reload models' })
  expect(await screen.findByText('He vivido aquí.')).toBeTruthy()
  fireEvent.click(reload)
  // Assert
  expect(await screen.findByRole('combobox', { name: 'AI model' })).toBeTruthy()
})
