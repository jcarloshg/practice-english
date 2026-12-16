import { expect, test } from 'vitest'
import { LoadTheme } from '../../application/load-theme'
import { FakeApplier, FakeSystemPreference, FakeThemeStore } from '../fakes'

test('uses the stored theme', () => {
  // Arrange
  const applier = new FakeApplier()
  const useCase = new LoadTheme(new FakeThemeStore('dark'), new FakeSystemPreference(false), applier)
  // Act
  const theme = useCase.execute()
  // Assert
  expect(theme).toBe('dark')
  expect(applier.applied).toEqual(['dark'])
})

test('follows a dark system preference when nothing is stored', () => {
  // Arrange
  const useCase = new LoadTheme(new FakeThemeStore(), new FakeSystemPreference(true), new FakeApplier())
  // Act
  const theme = useCase.execute()
  // Assert
  expect(theme).toBe('dark')
})

test('falls back to light', () => {
  // Arrange
  const useCase = new LoadTheme(new FakeThemeStore(), new FakeSystemPreference(false), new FakeApplier())
  // Act
  const theme = useCase.execute()
  // Assert
  expect(theme).toBe('light')
})

test('ignores an invalid stored value', () => {
  // Arrange
  const useCase = new LoadTheme(new FakeThemeStore('blue'), new FakeSystemPreference(true), new FakeApplier())
  // Act
  const theme = useCase.execute()
  // Assert
  expect(theme).toBe('dark')
})
