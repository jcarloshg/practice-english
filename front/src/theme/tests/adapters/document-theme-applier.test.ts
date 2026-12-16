// @vitest-environment jsdom
import { afterEach, expect, test } from 'vitest'
import { DocumentThemeApplier } from '../../adapters/document-theme-applier'

afterEach(() => {
  document.documentElement.className = ''
  document.documentElement.style.colorScheme = ''
})

test('applies dark to the document', () => {
  // Arrange
  const applier = new DocumentThemeApplier()
  // Act
  applier.apply('dark')
  // Assert
  expect(document.documentElement.classList.contains('dark')).toBe(true)
  expect(document.documentElement.style.colorScheme).toBe('dark')
})

test('removes dark when applying light', () => {
  // Arrange
  document.documentElement.classList.add('dark')
  // Act
  new DocumentThemeApplier().apply('light')
  // Assert
  expect(document.documentElement.classList.contains('dark')).toBe(false)
  expect(document.documentElement.style.colorScheme).toBe('light')
})
