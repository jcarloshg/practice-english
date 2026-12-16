// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { PracticeSettingsForm } from '../../../adapters/ui/PracticeSettingsForm'

afterEach(cleanup)

test('fields are labelled, grouped and described', () => {
  // Arrange / Act
  render(<PracticeSettingsForm values={{ tws: '', tra: '', start: '', end: '' }} onChange={() => {}} />)
  // Assert
  expect(screen.getByRole('group', { name: 'Practice settings' })).toBeTruthy()
  expect(screen.getAllByRole('textbox')).toHaveLength(4)
  const start = screen.getByLabelText(/Range start/)
  expect(start.getAttribute('aria-describedby')).toBe('start-hint')
  expect(document.getElementById('start-hint')?.textContent).toContain('Optional')
})
