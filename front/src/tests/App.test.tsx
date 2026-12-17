// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, test, vi } from 'vitest'
import App from '../App'
import type { AudioPracticeUseCases } from '../audio-practice/ports/inbound/use-cases'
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

const theme = { loadTheme: { execute: () => 'light' as const }, toggleTheme: { execute: () => 'dark' as const } }

function renderAt(path: string) {
  render(
    <ThemeProvider useCases={theme}>
      <MemoryRouter initialEntries={[path]}>
        <App audioPractice={audioPractice} />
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
  expect(screen.getAllByRole('link')).toHaveLength(4)
})
