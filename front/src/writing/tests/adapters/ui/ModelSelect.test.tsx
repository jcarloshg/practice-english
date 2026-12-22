// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { ModelSelect } from '../../../adapters/ui/ModelSelect'

expect.extend(matchers)
afterEach(cleanup)

const props = { onChange: () => {}, onRetry: () => {} }

test('offers only the enabled models under a visible label and reports a change', () => {
  // Arrange
  const onChange = vi.fn()
  render(<ModelSelect {...props} models={['a', 'b']} value="a" onChange={onChange} />)
  const select = screen.getByRole('combobox', { name: 'AI model' })
  // Act
  fireEvent.change(select, { target: { value: 'b' } })
  // Assert
  expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['a', 'b'])
  expect(onChange).toHaveBeenCalledWith('b')
})

test('announces loading', () => {
  render(<ModelSelect {...props} />)
  expect(screen.getByRole('status', { name: 'Loading the models' })).toBeTruthy()
})

test('an error offers to reload', () => {
  // Arrange
  const onRetry = vi.fn()
  render(<ModelSelect {...props} error="No server." onRetry={onRetry} />)
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Reload models' }))
  // Assert
  expect(screen.getByRole('alert').textContent).toContain('No server.')
  expect(onRetry).toHaveBeenCalledTimes(1)
})

test('with no models it says how to add one', () => {
  render(<ModelSelect {...props} models={[]} />)
  expect(screen.getByRole('status').textContent).toContain('ollama pull')
})

test.each([
  ['loading', {}],
  ['error', { error: 'No server.' }],
  ['empty', { models: [] }],
  ['success', { models: ['a'], value: 'a' }],
])('has no accessibility violations: %s', async (_name, state) => {
  const { container } = render(<ModelSelect {...props} {...state} />)
  expect(await axe(container)).toHaveNoViolations()
})
