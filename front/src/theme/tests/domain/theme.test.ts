import { expect, test } from 'vitest'
import { parseTheme, toggleTheme } from '../../domain/theme'

test('toggles light to dark', () => {
  // Arrange
  const theme = 'light'
  // Act
  const result = toggleTheme(theme)
  // Assert
  expect(result).toBe('dark')
})

test('toggles dark to light', () => {
  // Arrange
  const theme = 'dark'
  // Act
  const result = toggleTheme(theme)
  // Assert
  expect(result).toBe('light')
})

test('accepts known themes', () => {
  // Arrange
  const values = ['dark', 'light']
  // Act
  const results = values.map(parseTheme)
  // Assert
  expect(results).toEqual(['dark', 'light'])
})

test('rejects unknown values', () => {
  // Arrange
  const values = ['blue', null, 42, '']
  // Act
  const results = values.map(parseTheme)
  // Assert
  expect(results).toEqual([undefined, undefined, undefined, undefined])
})
