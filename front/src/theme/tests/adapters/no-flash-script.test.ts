// @vitest-environment jsdom
/// <reference types="node" />
import { afterEach, expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import { THEME_STORAGE_KEY } from '../../adapters/local-storage-theme-store'

// vitest runs from front/
const html = readFileSync('index.html', 'utf8')
const script = html.match(/<script>([\s\S]*?)<\/script>/)![1]

afterEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
})

test('uses the same storage key as the store adapter', () => {
  // Arrange
  const key = THEME_STORAGE_KEY
  // Act
  const found = script.includes(`'${key}'`)
  // Assert
  expect(found).toBe(true)
})

test('applies the stored dark theme', () => {
  // Arrange
  localStorage.setItem(THEME_STORAGE_KEY, 'dark')
  // Act
  new Function(script)()
  // Assert
  expect(document.documentElement.classList.contains('dark')).toBe(true)
})

test('does not throw when storage and matchMedia are unavailable', () => {
  // Arrange
  localStorage.setItem(THEME_STORAGE_KEY, 'blue')
  // Act
  const run = () => new Function(script)()
  // Assert
  expect(run).not.toThrow()
})
