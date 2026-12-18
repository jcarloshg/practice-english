// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { PartsPicker } from '../../../adapters/ui/PartsPicker'
import type { PartKey } from '../../../domain/parts-of-speech'

expect.extend(matchers)
afterEach(cleanup)

function renderPicker(selected: PartKey[], over: { pending?: boolean } = {}) {
  const onChange = vi.fn()
  const onContinue = vi.fn()
  const view = render(<PartsPicker selected={selected} onChange={onChange} onContinue={onContinue} pending={over.pending ?? false} />)
  return { onChange, onContinue, ...view }
}

test('lists the nine parts and checks only the selected one', () => {
  // Arrange / Act
  renderPicker(['verbs'])
  // Assert
  const boxes = screen.getAllByRole('checkbox')
  expect(boxes).toHaveLength(9)
  expect(screen.getByRole('checkbox', { name: /Verbs/ }).getAttribute('aria-checked')).toBe('true')
  expect(screen.getByRole('checkbox', { name: /Nouns/ }).getAttribute('aria-checked')).toBe('false')
  expect(screen.getByRole('status').textContent).toBe('1 selected')
})

test('checking a row reports the selection in table order', () => {
  // Arrange
  const { onChange } = renderPicker(['verbs'])
  // Act
  fireEvent.click(screen.getByRole('checkbox', { name: /Nouns/ }))
  // Assert
  expect(onChange).toHaveBeenCalledWith(['nouns', 'verbs'])
})

test('unchecking removes only that part', () => {
  // Arrange
  const { onChange } = renderPicker(['nouns', 'verbs'])
  // Act
  fireEvent.click(screen.getByRole('checkbox', { name: /Nouns/ }))
  // Assert
  expect(onChange).toHaveBeenCalledWith(['verbs'])
})

test('with nothing selected Continue is disabled and the text says why', () => {
  // Arrange / Act
  renderPicker([])
  // Assert
  expect((screen.getByRole('button', { name: 'Continue' }) as HTMLButtonElement).disabled).toBe(true)
  expect(screen.getByRole('status').textContent).toBe('Choose at least one part of speech')
})

test('Continue asks to start once', () => {
  // Arrange
  const { onContinue } = renderPicker(['verbs'])
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
  // Assert
  expect(onContinue).toHaveBeenCalledTimes(1)
})

test('while pending the controls are disabled', () => {
  // Arrange / Act
  renderPicker(['verbs'], { pending: true })
  // Assert
  expect((screen.getByRole('button', { name: 'Thinking…' }) as HTMLButtonElement).disabled).toBe(true)
  expect((screen.getByRole('checkbox', { name: /Nouns/ }) as HTMLButtonElement).disabled).toBe(true)
})

test('has no accessibility violations', async () => {
  // Arrange
  const { container } = renderPicker(['verbs'])
  // Act
  const results = await axe(container)
  // Assert
  expect(results).toHaveNoViolations()
})
