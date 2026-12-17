// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { RouterProvider } from '@tanstack/react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { createWrapper } from '../../../../tests/query-test-utils'
import { createPageRouter } from '../../../../tests/query-test-utils'
import { HomePage } from '../../../adapters/ui/HomePage'
import { fail, ok } from '../../../domain/result'
import type { HomeUseCases } from '../../../ports/inbound/use-cases'

afterEach(cleanup)

async function renderHome(overrides: Partial<HomeUseCases> = {}) {
  const useCases: HomeUseCases = {
    getTopWords: { execute: async () => ok([{ word: 'hello', clicks: 4 }, { word: 'world', clicks: 1 }]) },
    listAudiosByWord: { execute: async () => ok([{ id: '1', name: 'Once 01' }]) },
    ...overrides,
  }
  const router = createPageRouter(HomePage)
  await router.load()
  const Wrapper = createWrapper({ home: useCases })
  render(
    <Wrapper>
      <RouterProvider router={router} />
    </Wrapper>,
  )
}

test('renders the list of hardest words with their counters', async () => {
  // Arrange / Act
  await renderHome()
  // Assert
  await screen.findByRole('button', { name: /hello/ })
  const list = screen.getAllByRole('list').find((l) => l.tagName === 'OL')!
  const items = within(list).getAllByRole('listitem')
  expect(items.map((i) => i.textContent)).toEqual(['1.hello4 clicks', '2.world1 click'])
})

test('shows a loading placeholder first', async () => {
  // Arrange / Act
  await renderHome({ getTopWords: { execute: () => new Promise(() => {}) } })
  // Assert
  expect(screen.getByRole('status', { name: 'Loading your hardest words' })).toBeTruthy()
})

test('explains the empty state and links to Listening', async () => {
  // Arrange / Act
  await renderHome({ getTopWords: { execute: async () => ok([]) } })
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
  await renderHome({ getTopWords: { execute } })
  // Act
  expect((await screen.findByRole('alert')).textContent).toContain('Could not load your hardest words.')
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  // Assert
  expect(await screen.findByRole('button', { name: /hello/ })).toBeTruthy()
})

test('names the selected word in the four skill cards, below the words card', async () => {
  // Arrange
  await renderHome()
  // Act
  fireEvent.click(await screen.findByRole('button', { name: /hello/ }))
  // Assert
  expect(screen.getAllByText('In development. Coming soon.')).toHaveLength(3)
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(4)
  const wordsCard = screen.getByRole('region', { name: 'Your hardest words' })
  const skills = screen.getByRole('heading', { name: 'Ways to practice "hello"' })
  expect(wordsCard.compareDocumentPosition(skills) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  for (const skill of ['Listen with "hello"', 'Write with "hello"', 'Read with "hello"', 'Speak with "hello"'])
    expect(screen.getByRole('heading', { name: skill })).toBeTruthy()
})

test('shows the four skill cards in a 2x2 grid even before a word is selected', async () => {
  // Arrange / Act
  await renderHome()
  await screen.findByRole('button', { name: /hello/ })
  // Assert
  const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
  expect(titles).toEqual(['Listen', 'Write', 'Read', 'Speak'])
  expect(screen.getAllByRole('heading', { level: 3 })[0].closest('ul')!.className).toContain('grid-cols-2')
})

test('lists the audios that contain the selected word inside the Listen card', async () => {
  // Arrange
  await renderHome()
  // Act
  fireEvent.click(await screen.findByRole('button', { name: /hello/ }))
  // Assert
  const list = await screen.findByRole('list', { name: 'Audios with "hello"' })
  expect(within(list).getByRole('link', { name: 'Once 01' })).toBeTruthy()
})

test('says when no audio contains the word', async () => {
  // Arrange
  await renderHome({ listAudiosByWord: { execute: async () => ok([]) } })
  // Act
  fireEvent.click(await screen.findByRole('button', { name: /hello/ }))
  // Assert
  await waitFor(() => expect(screen.getByText(/No audio contains "hello"/)).toBeTruthy())
})

test('asks to select a word before listing audios', async () => {
  // Arrange / Act
  await renderHome()
  await screen.findByRole('button', { name: /hello/ })
  // Assert
  expect(screen.getByText('Select a word to see the audios that contain it.')).toBeTruthy()
})

test('has no audios card and a single column', async () => {
  // Arrange / Act
  await renderHome()
  await screen.findByRole('button', { name: /hello/ })
  // Assert
  expect(screen.queryByRole('region', { name: /Audios/ })).toBeNull()
})

test('tags each skill card with its skill name and an icon', async () => {
  // Arrange / Act
  await renderHome()
  await screen.findByRole('button', { name: /hello/ })
  // Assert
  const cards = screen.getAllByRole('heading', { level: 3 }).map((h) => h.closest('li')!)
  expect(cards.map((c) => c.querySelector('span')!.textContent)).toEqual(['Listening', 'Write', 'Read', 'Speak'])
  for (const card of cards) expect(card.querySelector('span svg[aria-hidden="true"]')).toBeTruthy()
})

test('shows the hardest word as the hero with its clicks and rank', async () => {
  // Arrange / Act
  await renderHome()
  // Assert
  const hero = await screen.findByRole('heading', { name: 'hello', level: 2 })
  expect(hero).toBeTruthy()
  expect(screen.getByText('Your hardest word')).toBeTruthy()
  expect(screen.getByText('4 clicks · number 1 of 2')).toBeTruthy()
  expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('4')
})

test('the hero follows the selected word and its button selects it', async () => {
  // Arrange
  await renderHome()
  await screen.findByRole('heading', { name: 'hello', level: 2 })
  // Act
  fireEvent.click(screen.getByRole('button', { name: /world/ }))
  // Assert
  expect(screen.getByRole('heading', { name: 'world', level: 2 })).toBeTruthy()
  expect(screen.getByText('Practicing now')).toBeTruthy()
  expect((screen.getByRole('button', { name: 'Practicing this word' }) as HTMLButtonElement).disabled).toBe(true)
})

test('practices the hero word with its button', async () => {
  // Arrange
  await renderHome()
  // Act
  fireEvent.click(await screen.findByRole('button', { name: 'Practice this word' }))
  // Assert
  expect(await screen.findByRole('list', { name: 'Audios with "hello"' })).toBeTruthy()
})
