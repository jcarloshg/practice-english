// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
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
  expect(within(sidebar).getAllByRole('link')).toHaveLength(6)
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
  await renderAt('/write')
  // Assert
  expect(screen.getByRole('heading', { name: 'Write', level: 1 })).toBeTruthy()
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
  expect(links.map((l) => l.textContent)).toEqual(['Home', 'Listening', 'Manage audios', 'Write', 'Read', 'Speak'])
  for (const link of links) expect(link.querySelector('svg[aria-hidden="true"]')).toBeTruthy()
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
  expect(labels).toEqual(['Home', 'Listening', 'Manage audios', 'Write', 'Read', 'Speak'])
  const listeningItem = screen.getByRole('link', { name: 'Listening' }).closest('li')!
  expect(within(listeningItem).getByRole('link', { name: 'Manage audios' })).toBeTruthy()
  expect(screen.getByRole('heading', { level: 1, name: 'Manage audios' })).toBeTruthy()
})
