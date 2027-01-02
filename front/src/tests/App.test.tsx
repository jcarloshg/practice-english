// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { RouterProvider } from '@tanstack/react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { createTestRouter } from '../router/routes'
import type { AudioPracticeUseCases } from '../audio-practice/ports/inbound/use-cases'
import type { HomeUseCases } from '../home/ports/inbound/use-cases'
import type { AudioManagementUseCases } from '../audio-management/ports/inbound/use-cases'
import { createWrapper } from './query-test-utils'
import { ThemeProvider } from '../theme/adapters/ui/ThemeProvider'

afterEach(cleanup)

const audioPractice = {
  listAudios: { execute: async () => ({ ok: true, value: [] }) },
  selectAudio: { execute: vi.fn() },
  configurePractice: { execute: vi.fn() },
  startPractice: { execute: vi.fn() },
  pausePractice: { execute: vi.fn() },
  resumePractice: { execute: vi.fn() },
  setPlaybackRate: { execute: vi.fn() },
  updatePractice: { execute: vi.fn() },
  stopPractice: { execute: vi.fn() },
  onSessionChange: () => () => {},
} as unknown as AudioPracticeUseCases

const home = {
  getTopWords: { execute: async () => ({ ok: true, value: [] }) },
  listAudiosByWord: { execute: async () => ({ ok: true, value: [] }) },
} as unknown as HomeUseCases

const audioManagement = {
  list: { execute: async () => ({ ok: true, value: [] }) },
} as unknown as AudioManagementUseCases

const theme = { loadTheme: { execute: () => 'light' as const }, toggleTheme: { execute: () => 'dark' as const } }

async function renderAt(path: string) {
  const router = createTestRouter(path)
  await router.load()
  const Wrapper = createWrapper({ home, audioManagement, audioPractice })
  render(
    <Wrapper>
      <ThemeProvider useCases={theme}>
        <RouterProvider router={router} />
      </ThemeProvider>
    </Wrapper>,
  )
}

test('has sidebar, navigation, main and the theme toggle', async () => {
  // Arrange / Act
  await renderAt('/listening')
  // Assert
  expect(screen.getByRole('complementary')).toBeTruthy()
  expect(screen.getByRole('navigation', { name: 'Skills' })).toBeTruthy()
  expect(screen.getByRole('main')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Dark theme' })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Listening' }).getAttribute('aria-current')).toBe('page')
})

test('keeps the toggle on other pages', async () => {
  // Arrange / Act
  await renderAt('/speak')
  // Assert
  expect(screen.getByRole('button', { name: 'Dark theme' })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Speak' }).getAttribute('aria-current')).toBe('page')
})

test('keeps the navigation and the toggle inside the sidebar', async () => {
  // Arrange
  await renderAt('/listening')
  // Act
  const sidebar = screen.getByRole('complementary')
  // Assert
  expect(sidebar.contains(screen.getByRole('navigation', { name: 'Skills' }))).toBe(true)
  expect(sidebar.contains(screen.getByRole('button', { name: 'Dark theme' }))).toBe(true)
  expect(within(sidebar).getAllByRole('link')).toHaveLength(14)
})

test('puts the skip link first and points it at the main region', async () => {
  // Arrange / Act
  await renderAt('/listening')
  const skip = screen.getByRole('link', { name: 'Skip to content' })
  // Assert
  expect(screen.getAllByRole('link')[0]).toBe(skip)
  expect(skip.getAttribute('href')).toBe('#content')
  expect(screen.getByRole('main').id).toBe('content')
})

test('explains that a placeholder skill is not available and offers a next step', async () => {
  // Arrange / Act
  await renderAt('/read')
  // Assert
  expect(screen.getByRole('heading', { name: 'Read', level: 1 })).toBeTruthy()
  expect(screen.getByText(/not available yet/)).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Go to Listening' })).toBeTruthy()
})

test('opens Home at the root and links to it', async () => {
  // Arrange / Act
  await renderAt('/')
  // Assert
  expect(screen.getByRole('heading', { name: 'Home', level: 1 })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Home' }).getAttribute('aria-current')).toBe('page')
})

test('gives every navigation link an icon', async () => {
  // Arrange / Act
  await renderAt('/home')
  // Assert
  const links = within(screen.getByRole('navigation', { name: 'Skills' })).getAllByRole('link')
  expect(links.map((l) => l.textContent)).toEqual(['Home', 'Listening', 'Manage audios', 'Write', 'Read', 'Speak', 'Analysis', 'Analysis models', 'Probability basics', 'Distributions', 'Bernoulli', 'Binomial', 'Combinations', 'Glossary'])
  for (const link of links) expect(link.querySelector('svg[aria-hidden="true"]')).toBeTruthy()
})

test('groups the navigation links under named sections', async () => {
  // Arrange / Act
  await renderAt('/home')
  // Assert
  const names = (section: string) => within(screen.getByRole('list', { name: section })).getAllByRole('link').map((l) => l.textContent)
  expect(names('English')).toEqual(['Listening', 'Manage audios', 'Write', 'Read', 'Speak', 'Analysis'])
  expect(names('AI')).toEqual(['Analysis models'])
  expect(names('Probability & Statistics')).toEqual(['Probability basics', 'Distributions', 'Bernoulli', 'Binomial', 'Combinations', 'Glossary'])
})

test('redirects the old /talk address to Speak', async () => {
  // Arrange / Act
  await renderAt('/talk')
  // Assert
  expect(screen.getByRole('link', { name: 'Speak' }).getAttribute('aria-current')).toBe('page')
})

test('lists Manage audios as a child of Listening and opens its page', async () => {
  // Arrange / Act
  await renderAt('/manage-audios')
  // Assert
  const labels = within(screen.getByRole('navigation', { name: 'Skills' }))
    .getAllByRole('link')
    .map((link) => link.textContent)
  expect(labels).toEqual(['Home', 'Listening', 'Manage audios', 'Write', 'Read', 'Speak', 'Analysis', 'Analysis models', 'Probability basics', 'Distributions', 'Bernoulli', 'Binomial', 'Combinations', 'Glossary'])
  const listeningItem = screen.getByRole('link', { name: 'Listening' }).closest('li')!
  expect(within(listeningItem).getByRole('link', { name: 'Manage audios' })).toBeTruthy()
  expect(screen.getByRole('heading', { level: 1, name: 'Manage audios' })).toBeTruthy()
})

test('shows and hides the grid columns with the sidebar switch', async () => {
  // Arrange
  await renderAt('/home')
  const toggle = screen.getByRole('switch', { name: 'Grid columns' })
  expect(screen.queryByTestId('grid-overlay')).toBeNull()
  // Act
  fireEvent.click(toggle)
  // Assert
  expect(screen.getByTestId('grid-overlay').firstElementChild!.children).toHaveLength(12)
  fireEvent.click(toggle)
  expect(screen.queryByTestId('grid-overlay')).toBeNull()
})

test('collapses the menu to icons and expands it again, keeping every link named', async () => {
  // Arrange
  await renderAt('/home')
  const toggle = screen.getByRole('button', { name: 'Collapse menu' })
  // Act
  fireEvent.click(toggle)
  // Assert
  expect(toggle.getAttribute('aria-expanded')).toBe('false')
  expect(screen.getByRole('link', { name: 'Listening' }).getAttribute('title')).toBe('Listening')
  fireEvent.click(screen.getByRole('button', { name: 'Expand menu' }))
  expect(toggle.getAttribute('aria-expanded')).toBe('true')
  expect(screen.getByRole('link', { name: 'Listening' }).getAttribute('title')).toBeNull()
})

test('shows the catalog of distributions and opens one as a child of Distributions', async () => {
  // Arrange
  await renderAt('/distributions')
  const card = within(screen.getByRole('main')).getByRole('link', { name: 'Bernoulli distribution' })
  // Act
  fireEvent.click(card)
  // Assert
  expect(await screen.findByRole('heading', { level: 1, name: 'Bernoulli distribution' })).toBeTruthy()
  const nav = within(screen.getByRole('navigation', { name: 'Skills' }))
  expect(nav.getByRole('link', { name: 'Bernoulli' }).getAttribute('aria-current')).toBe('page')
  expect(nav.getByRole('link', { name: 'Distributions' }).getAttribute('aria-current')).toBeNull()
})
