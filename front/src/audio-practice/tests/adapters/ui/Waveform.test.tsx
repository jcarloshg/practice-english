// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { afterEach, expect, test, vi } from 'vitest'
import { Waveform } from '../../../adapters/ui/Waveform'

afterEach(cleanup)

const peaks = [0.2, 0.8, 1, 0.5]

function setup(props: { start?: string; end?: string; status?: 'loading' | 'ready' | 'error' } = {}) {
  const onRangeChange = vi.fn()
  render(
    <Waveform
      status={props.status ?? 'ready'}
      peaks={peaks}
      duration={10}
      start={props.start ?? ''}
      end={props.end ?? ''}
      onRangeChange={onRangeChange}
    />,
  )
  const area = screen.queryByTestId('waveform-area')
  // 400 px wide, 10 s long: 40 px per second.
  if (area) area.getBoundingClientRect = () => ({ left: 0, width: 400 }) as DOMRect
  return { area, onRangeChange }
}

test('shows a loading placeholder while the waveform is computed', () => {
  // Arrange / Act
  setup({ status: 'loading' })
  // Assert
  expect(screen.getByRole('status', { name: 'Loading waveform' })).toBeTruthy()
})

test('draws nothing when the waveform failed', () => {
  // Arrange / Act
  const { area } = setup({ status: 'error' })
  // Assert
  expect(area).toBeNull()
})

test('selects the dragged range', () => {
  // Arrange
  const { area, onRangeChange } = setup()

  // Act
  fireEvent.pointerDown(area!, { clientX: 80 })
  fireEvent.pointerMove(area!, { clientX: 200 })
  fireEvent.pointerUp(area!)

  // Assert
  expect(onRangeChange).toHaveBeenLastCalledWith({ start: 2, end: 5 })
})

test('moves only the end when its handle is dragged', () => {
  // Arrange
  const { onRangeChange } = setup({ start: '2', end: '5' })
  const handle = screen.getByRole('slider', { name: 'Range end' })

  // Act
  fireEvent.pointerDown(handle, { clientX: 200 })
  fireEvent.pointerMove(handle, { clientX: 280 })

  // Assert
  expect(onRangeChange).toHaveBeenLastCalledWith({ start: 2, end: 7 })
})

test('shows the typed range with sliders and its text', () => {
  // Arrange / Act
  setup({ start: '1', end: '3' })

  // Assert
  expect(screen.getByRole('slider', { name: 'Range start' }).getAttribute('aria-valuenow')).toBe('1')
  expect(screen.getByRole('slider', { name: 'Range end' }).getAttribute('aria-valuenow')).toBe('3')
  expect(screen.getByRole('slider', { name: 'Range end' }).getAttribute('aria-valuetext')).toBe('3.0 s')
  expect(screen.getByText('Selected: 1.0 s – 3.0 s')).toBeTruthy()
})

test('shows no selection when the form has no valid range', () => {
  // Arrange / Act
  setup({ start: '', end: '' })
  // Assert
  expect(screen.queryAllByRole('slider')).toHaveLength(0)
})

test('moves a handle with the arrow keys', () => {
  // Arrange
  const { onRangeChange } = setup({ start: '2', end: '5' })
  const handle = screen.getByRole('slider', { name: 'Range end' })

  // Act
  fireEvent.keyDown(handle, { key: 'ArrowRight' })
  fireEvent.keyDown(handle, { key: 'ArrowRight', shiftKey: true })

  // Assert
  expect(onRangeChange).toHaveBeenNthCalledWith(1, { start: 2, end: 5.1 })
  expect(onRangeChange).toHaveBeenNthCalledWith(2, { start: 2, end: 6 })
})

test('clears the range', () => {
  // Arrange
  const { onRangeChange } = setup({ start: '2', end: '5' })

  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Clear range' }))

  // Assert
  expect(onRangeChange).toHaveBeenCalledWith(undefined)
})

test('uses only theme tokens for colour, so both themes work', () => {
  // Arrange
  const source = readFileSync('src/audio-practice/adapters/ui/Waveform.tsx', 'utf8')

  // Act
  const rawColours = source.match(/#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(/g)

  // Assert
  expect(rawColours).toBeNull()
})
