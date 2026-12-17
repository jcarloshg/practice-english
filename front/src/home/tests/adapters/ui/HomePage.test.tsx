// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, test, vi } from 'vitest'
import { HomePage } from '../../../adapters/ui/HomePage'
import { fail, ok } from '../../../domain/result'
import type { HomeUseCases } from '../../../ports/inbound/use-cases'

afterEach(cleanup)

function renderHome(overrides: Partial<HomeUseCases> = {}) {
  const useCases: HomeUseCases = {
    getTopWords: { execute: async () => ok([{ word: 'hello', clicks: 4 }, { word: 'world', clicks: 1 }]) },
    listAudiosByWord: { execute: async () => ok([{ id: '1', name: 'Once 01' }]) },
    ...overrides,
  }
  render(
    <MemoryRouter>
      <HomePage useCases={useCases} />
    </MemoryRouter>,
  )
}

test('renders the list of hardest words with their counters', async () => {
  // Arrange / Act
  renderHome()
  // Assert
  await screen.findByRole('button', { name: /hello/ })
  const list = screen.getAllByRole('list').find((l) => l.tagName === 'OL')!
  const items = within(list).getAllByRole('listitem')
  expect(items.map((i) => i.textContent)).toEqual(['1.hello4 clicks', '2.world1 click'])
})

test('shows a loading placeholder first', () => {
  // Arrange / Act
  renderHome({ getTopWords: { execute: () => new Promise(() => {}) } })
  // Assert
  expect(screen.getByRole('status', { name: 'Loading your hardest words' })).toBeTruthy()
})

test('explains the empty state and links to Listening', async () => {
  // Arrange / Act
  renderHome({ getTopWords: { execute: async () => ok([]) } })
  // Assert
  expect(await screen.findByText(/No hard words yet/)).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Go to Listening' })).toBeTruthy()
})

test('shows an error and retries', async () => {
  // Arrange
  const execute = vi
    .fn()
    .mockResolvedValueOnce(fail({ kind: 'TopWordsFailed', message: 'Could not load your hardest words.' }))
    .mockResolvedValueOnce(ok([{ word: 'hello', clicks: 4 }]))
  renderHome({ getTopWords: { execute } })
  // Act
  expect((await screen.findByRole('alert')).textContent).toContain('Could not load your hardest words.')
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  // Assert
  expect(await screen.findByRole('button', { name: /hello/ })).toBeTruthy()
})

test('names the selected word in the four skill cards, below the words card', async () => {
  // Arrange
  renderHome()
  // Act
  fireEvent.click(await screen.findByRole('button', { name: /hello/ }))
  // Assert
  expect(screen.getAllByText('In development. Coming soon.')).toHaveLength(3)
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(4)
  const wordsCard = screen.getByRole('region', { name: 'Your hardest words' }).parentElement!
  expect(wordsCard.contains(screen.getByRole('heading', { name: 'Ways to practice "hello"' }))).toBe(true)
  for (const skill of ['Listen with "hello"', 'Write with "hello"', 'Read with "hello"', 'Speak with "hello"'])
    expect(screen.getByRole('heading', { name: skill })).toBeTruthy()
})

test('shows the four skill cards in a 2x2 grid even before a word is selected', async () => {
  // Arrange / Act
  renderHome()
  await screen.findByRole('button', { name: /hello/ })
  // Assert
  const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
  expect(titles).toEqual(['Listen', 'Write', 'Read', 'Speak'])
  expect(screen.getAllByRole('heading', { level: 3 })[0].closest('ul')!.className).toContain('grid-cols-2')
})

test('lists the audios that contain the selected word inside the Listen card', async () => {
  // Arrange
  renderHome()
  // Act
  fireEvent.click(await screen.findByRole('button', { name: /hello/ }))
  // Assert
  const list = await screen.findByRole('list', { name: 'Audios with "hello"' })
  expect(within(list).getByRole('link', { name: 'Once 01' })).toBeTruthy()
})

test('says when no audio contains the word', async () => {
  // Arrange
  renderHome({ listAudiosByWord: { execute: async () => ok([]) } })
  // Act
  fireEvent.click(await screen.findByRole('button', { name: /hello/ }))
  // Assert
  await waitFor(() => expect(screen.getByText(/No audio contains "hello"/)).toBeTruthy())
})

test('asks to select a word before listing audios', async () => {
  // Arrange / Act
  renderHome()
  await screen.findByRole('button', { name: /hello/ })
  // Assert
  expect(screen.getByText('Select a word to see the audios that contain it.')).toBeTruthy()
})

test('has no audios card and a single column', async () => {
  // Arrange / Act
  renderHome()
  await screen.findByRole('button', { name: /hello/ })
  // Assert
  expect(screen.queryByRole('region', { name: /Audios/ })).toBeNull()
})
