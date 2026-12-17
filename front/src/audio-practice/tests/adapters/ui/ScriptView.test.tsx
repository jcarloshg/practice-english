// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { fail, ok } from '../../../domain/result'
import { ScriptView } from '../../../adapters/ui/ScriptView'

afterEach(cleanup)

test('renders one button per word and keeps punctuation as text', () => {
  const useCase = { execute: vi.fn() }

  render(<ScriptView audioId="1" script="Hello, world!" registerWordClick={useCase} />)

  expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Hello', 'world'])
  expect(screen.getByTestId('script-text').textContent).toBe('Hello, world!')
})

test('shows an empty state when the script is empty', () => {
  render(<ScriptView audioId="1" script="" registerWordClick={{ execute: vi.fn() }} />)

  expect(screen.queryAllByRole('button')).toHaveLength(0)
  expect(screen.getByText('This audio has no script.')).toBeTruthy()
})

test('calls the use case with the audio id and the clicked word', async () => {
  const execute = vi.fn(async () => ok(1))
  render(<ScriptView audioId="7" script="Hello world" registerWordClick={{ execute }} />)

  fireEvent.click(screen.getByRole('button', { name: 'Hello' }))

  await waitFor(() => expect(execute).toHaveBeenCalledWith('7', 'Hello'))
})

test('shows an alert when saving the click fails', async () => {
  const execute = async () => fail({ kind: 'ClickFailed' as const, message: 'Could not save your click.' })
  render(<ScriptView audioId="1" script="Hello" registerWordClick={{ execute }} />)

  fireEvent.click(screen.getByRole('button', { name: 'Hello' }))

  expect((await screen.findByRole('alert')).textContent).toContain('Could not save your click.')
})

test('word buttons are native focusable buttons', () => {
  render(<ScriptView audioId="1" script="Hello" registerWordClick={{ execute: vi.fn() }} />)

  const button = screen.getByRole('button', { name: 'Hello' })
  button.focus()

  expect(document.activeElement).toBe(button)
  expect(button.getAttribute('type')).toBe('button')
})

test('renders 2000 words within 500 ms', () => {
  const script = Array.from({ length: 2000 }, (_, i) => `word${i}`).join(' ')
  const started = performance.now()

  render(<ScriptView audioId="1" script={script} registerWordClick={{ execute: vi.fn() }} />)

  expect(performance.now() - started).toBeLessThan(500)
  expect(screen.getAllByRole('button')).toHaveLength(2000)
})

test('announces the saved word and its new count', async () => {
  // Arrange
  render(<ScriptView audioId="1" script="Hello world" registerWordClick={{ execute: vi.fn(async () => ok(3)) }} />)
  // Act
  screen.getByRole('button', { name: 'Hello' }).click()
  // Assert
  expect((await screen.findByRole('status')).textContent).toContain('Saved "Hello" as a hard word (3 clicks).')
})
