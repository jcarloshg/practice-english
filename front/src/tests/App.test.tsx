// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, test, vi } from 'vitest'
import App from '../App'
import type { AudioPracticeUseCases } from '../audio-practice/ports/inbound/use-cases'
import type { HomeUseCases } from '../home/ports/inbound/use-cases'
import { ThemeProvider } from '../theme/adapters/ui/ThemeProvider'

afterEach(cleanup)

const audioPractice = {
  listAudios: { execute: async () => ({ ok: true, value: [] }) },
  selectAudio: { execute: vi.fn() },
  configurePractice: { execute: vi.fn() },
  startPractice: { execute: vi.fn() },
  pausePractice: { execute: vi.fn() },
  resumePractice: { execute: vi.fn() },
  onSessionChange: () => () => {},
} as unknown as AudioPracticeUseCases

const home = {
  getTopWords: { execute: async () => ({ ok: true, value: [] }) },
  listAudiosByWord: { execute: async () => ({ ok: true, value: [] }) },
} as unknown as HomeUseCases

const theme = { loadTheme: { execute: () => 'light' as const }, toggleTheme: { execute: () => 'dark' as const } }

function renderAt(path: string) {
  render(
    <ThemeProvider useCases={theme}>
      <MemoryRouter initialEntries={[path]}>
        <App audioPractice={audioPractice} home={home} />
      </MemoryRouter>
    </ThemeProvider>,
  )
}

test('has sidebar, navigation, main and the theme toggle', () => {
  // Arrange / Act
  renderAt('/listening')
  // Assert
  expect(screen.getByRole('complementary')).toBeTruthy()
  expect(screen.getByRole('navigation', { name: 'Skills' })).toBeTruthy()
  expect(screen.getByRole('main')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Dark theme' })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Listening' }).getAttribute('aria-current')).toBe('page')
})

test('keeps the toggle on other pages', () => {
  // Arrange / Act
  renderAt('/talk')
  // Assert
  expect(screen.getByRole('button', { name: 'Dark theme' })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Talk' }).getAttribute('aria-current')).toBe('page')
})

test('keeps the navigation and the toggle inside the sidebar', () => {
  // Arrange
  renderAt('/listening')
  // Act
  const sidebar = screen.getByRole('complementary')
  // Assert
  expect(sidebar.contains(screen.getByRole('navigation', { name: 'Skills' }))).toBe(true)
  expect(sidebar.contains(screen.getByRole('button', { name: 'Dark theme' }))).toBe(true)
  expect(within(sidebar).getAllByRole('link')).toHaveLength(5)
})

test('puts the skip link first and points it at the main region', () => {
  // Arrange / Act
  renderAt('/listening')
  const skip = screen.getByRole('link', { name: 'Skip to content' })
  // Assert
  expect(screen.getAllByRole('link')[0]).toBe(skip)
  expect(skip.getAttribute('href')).toBe('#content')
  expect(screen.getByRole('main').id).toBe('content')
})

test('explains that a placeholder skill is not available and offers a next step', () => {
  // Arrange / Act
  renderAt('/write')
  // Assert
  expect(screen.getByRole('heading', { name: 'Write', level: 1 })).toBeTruthy()
  expect(screen.getByText(/not available yet/)).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Go to Listening' })).toBeTruthy()
})

test('opens Home at the root and links to it', () => {
  // Arrange / Act
  renderAt('/')
  // Assert
  expect(screen.getByRole('heading', { name: 'Home', level: 1 })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Home' }).getAttribute('aria-current')).toBe('page')
})
