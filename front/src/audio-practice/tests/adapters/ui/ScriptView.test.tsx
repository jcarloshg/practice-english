// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { fail, ok } from '../../../domain/result'
import { Toaster } from '@/components/ui/sonner'
import { ScriptView } from '../../../adapters/ui/ScriptView'

afterEach(cleanup)

test('renders one button per word and keeps punctuation as text', () => {
  const useCase = { execute: vi.fn() }

  render(<ScriptView audioId="1" script="Hello, world!" registerWordClick={useCase} />)

  expect(within(screen.getByTestId('script-text')).getAllByRole('button').map((b) => b.textContent)).toEqual(['Hello', 'world'])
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
  expect(within(screen.getByTestId('script-text')).getAllByRole('button')).toHaveLength(2000)
})

test('shows a toast with the saved word and its new count', async () => {
  // Arrange
  render(
    <>
      <Toaster />
      <ScriptView audioId="1" script="Hello world" registerWordClick={{ execute: vi.fn(async () => ok(3)) }} />
    </>,
  )
  // Act
  screen.getByRole('button', { name: 'Hello' }).click()
  // Assert
  expect(await screen.findByText('Saved "Hello" as a hard word (3 clicks).')).toBeTruthy()
})

test('blurs and clears the script text with the switch', () => {
  // Arrange
  render(<ScriptView audioId="1" script="Hello world" registerWordClick={{ execute: vi.fn() }} />)
  const toggle = screen.getByRole('switch', { name: 'Blur script' })
  const text = screen.getByTestId('script-text')
  // Assert
  expect(toggle.getAttribute('aria-checked')).toBe('false')
  expect(text.className).not.toContain('blur-sm')
  // Act
  fireEvent.click(toggle)
  // Assert
  expect(toggle.getAttribute('aria-checked')).toBe('true')
  expect(text.className).toContain('blur-sm')
  // Act
  fireEvent.click(toggle)
  // Assert
  expect(text.className).not.toContain('blur-sm')
})

test('does not let the user click words while the script is blurred', () => {
  // Arrange
  const execute = vi.fn(async () => ok(1))
  render(<ScriptView audioId="1" script="Hello world" registerWordClick={{ execute }} />)
  fireEvent.click(screen.getByRole('switch', { name: 'Blur script' }))
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Hello' }))
  // Assert
  expect((screen.getByRole('button', { name: 'Hello' }) as HTMLButtonElement).disabled).toBe(true)
  expect(execute).not.toHaveBeenCalled()
})
