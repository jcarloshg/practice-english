import { expect, test } from 'vitest'

test('runs a test', () => {
  // Arrange
  const a = 1
  const b = 2

  // Act
  const sum = a + b

  // Assert
  expect(sum).toBe(3)
})
