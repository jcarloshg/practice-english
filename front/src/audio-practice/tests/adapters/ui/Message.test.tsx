// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { Message } from '../../../adapters/ui/Message'

afterEach(cleanup)

test('error messages are announced as alerts', () => {
  // Arrange / Act
  render(<Message text="Something failed" />)
  // Assert
  expect(screen.getByRole('alert').textContent).toBe('Something failed')
})

test('info messages are status regions', () => {
  // Arrange / Act
  render(<Message tone="info" text="Not audios available" />)
  // Assert
  expect(screen.getByRole('status').textContent).toBe('Not audios available')
})
