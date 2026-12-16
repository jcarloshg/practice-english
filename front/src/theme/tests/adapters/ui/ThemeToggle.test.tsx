// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import type { ThemeUseCases } from '../../../ports/inbound/use-cases'
import { ThemeProvider } from '../../../adapters/ui/ThemeProvider'
import { ThemeToggle } from '../../../adapters/ui/ThemeToggle'

afterEach(cleanup)

function fakeUseCases(initial: 'light' | 'dark' = 'light') {
  const toggle = vi.fn((current: 'light' | 'dark') => (current === 'light' ? 'dark' : 'light') as 'light' | 'dark')
  const useCases: ThemeUseCases = {
    loadTheme: { execute: () => initial },
    toggleTheme: { execute: toggle },
  }
  return { useCases, toggle }
}

function renderToggle(initial?: 'light' | 'dark') {
  const fake = fakeUseCases(initial)
  render(
    <ThemeProvider useCases={fake.useCases}>
      <ThemeToggle />
    </ThemeProvider>,
  )
  return fake
}

test('exposes its name and state', () => {
  // Arrange / Act
  renderToggle('light')
  // Assert
  const button = screen.getByRole('button', { name: 'Dark theme' })
  expect(button.getAttribute('aria-pressed')).toBe('false')
})

test('clicking toggles the theme', () => {
  // Arrange
  const { toggle } = renderToggle('light')
  const button = screen.getByRole('button', { name: 'Dark theme' })
  // Act
  fireEvent.click(button)
  // Assert
  expect(toggle).toHaveBeenCalledWith('light')
  expect(button.getAttribute('aria-pressed')).toBe('true')
})

test('starts pressed when the loaded theme is dark', () => {
  // Arrange / Act
  renderToggle('dark')
  // Assert
  expect(screen.getByRole('button', { name: 'Dark theme' }).getAttribute('aria-pressed')).toBe('true')
})

test('is a native button, so keyboard activation works', () => {
  // Arrange / Act
  renderToggle()
  // Assert
  const button = screen.getByRole('button', { name: 'Dark theme' })
  expect(button.tagName).toBe('BUTTON')
  expect(button.getAttribute('type')).toBe('button')
})
