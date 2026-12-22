// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest'
import { LocalStorageModelStore } from '../../adapters/local-storage-model-store'

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

test('a new store reads the saved choice', () => {
  // Arrange
  new LocalStorageModelStore().write('gemma4:12b')
  // Act / Assert
  expect(new LocalStorageModelStore().read()).toBe('gemma4:12b')
})

test('blocked storage gives no choice and does not throw', () => {
  // Arrange
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked')
  })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked')
  })
  const store = new LocalStorageModelStore()
  // Act / Assert
  expect(() => store.write('a')).not.toThrow()
  expect(store.read()).toBeUndefined()
})
