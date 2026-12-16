// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest'
import { MediaQueryThemePreference } from '../../adapters/media-query-theme-preference'

afterEach(() => vi.unstubAllGlobals())

test('detects a dark system preference', () => {
  // Arrange
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  // Act
  const result = new MediaQueryThemePreference().prefersDark()
  // Assert
  expect(result).toBe(true)
})

test('assumes light without matchMedia', () => {
  // Arrange
  vi.stubGlobal('matchMedia', undefined)
  // Act
  const result = new MediaQueryThemePreference().prefersDark()
  // Assert
  expect(result).toBe(false)
})
