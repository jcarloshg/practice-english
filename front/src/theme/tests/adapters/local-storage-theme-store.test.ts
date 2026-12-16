// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest'
import { LocalStorageThemeStore } from '../../adapters/local-storage-theme-store'

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

test('stores and reads the theme', () => {
  // Arrange
  const store = new LocalStorageThemeStore()
  // Act
  store.write('dark')
  // Assert
  expect(store.read()).toBe('dark')
})

test('survives unavailable storage', () => {
  // Arrange
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked')
  })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked')
  })
  const store = new LocalStorageThemeStore()
  // Act
  const write = () => store.write('dark')
  // Assert
  expect(write).not.toThrow()
  expect(store.read()).toBeUndefined()
})
