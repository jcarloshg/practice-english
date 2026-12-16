import { expect, test } from 'vitest'
import { ToggleTheme } from '../../application/toggle-theme'
import { FakeApplier, FakeThemeStore } from '../fakes'

test('applies and saves the new theme', () => {
  // Arrange
  const store = new FakeThemeStore()
  const applier = new FakeApplier()
  const useCase = new ToggleTheme(store, applier)
  // Act
  const theme = useCase.execute('light')
  // Assert
  expect(theme).toBe('dark')
  expect(applier.applied).toEqual(['dark'])
  expect(store.value).toBe('dark')
})

test('still returns and applies when saving does nothing', () => {
  // Arrange
  const applier = new FakeApplier()
  const useCase = new ToggleTheme(new FakeThemeStore(undefined, false), applier)
  // Act
  const theme = useCase.execute('light')
  // Assert
  expect(theme).toBe('dark')
  expect(applier.applied).toEqual(['dark'])
})
