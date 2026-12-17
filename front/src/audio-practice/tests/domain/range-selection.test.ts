import { expect, test } from 'vitest'
import {
  dragRange,
  formatTime,
  moveHandle,
  nudgeHandle,
  roundTime,
  selectionFromValues,
} from '../../domain/range-selection'

test('drags forward from anchor to current', () => {
  // Arrange / Act
  const range = dragRange(2, 5, 10)
  // Assert
  expect(range).toEqual({ start: 2, end: 5 })
})

test('orders the range when dragging backwards', () => {
  expect(dragRange(5, 2, 10)).toEqual({ start: 2, end: 5 })
})

test('stops the end at the duration', () => {
  expect(dragRange(2, 99, 10)).toEqual({ start: 2, end: 10 })
})

test('stops the start at zero', () => {
  expect(dragRange(2, -4, 10)).toEqual({ start: 0, end: 2 })
})

test('gives no range when the drag has not moved', () => {
  expect(dragRange(3, 3.02, 10)).toBeUndefined()
})

test('keeps the start handle before the end', () => {
  // Arrange
  const range = { start: 2, end: 5 }
  // Act
  const moved = moveHandle(range, 'start', 6, 10)
  // Assert
  expect(moved).toEqual({ start: 4.9, end: 5 })
})

test('keeps the end handle after the start', () => {
  expect(moveHandle({ start: 2, end: 5 }, 'end', 1, 10)).toEqual({ start: 2, end: 2.1 })
})

test('rounds to one decimal', () => {
  expect(roundTime(2.04)).toBe(2)
  expect(roundTime(2.06)).toBe(2.1)
})

test('nudges a handle and clamps it to the duration', () => {
  // Arrange
  const range = { start: 2, end: 9.95 }
  // Act
  const nudged = nudgeHandle(range, 'end', 1, 10)
  // Assert
  expect(nudged).toEqual({ start: 2, end: 10 })
})

test('reads a valid range typed in the form', () => {
  expect(selectionFromValues('1', '3', 10)).toEqual({ start: 1, end: 3 })
})

test('shows no selection for empty, invalid or reversed values', () => {
  expect(selectionFromValues('', '', 10)).toBeUndefined()
  expect(selectionFromValues('x', '3', 10)).toBeUndefined()
  expect(selectionFromValues('5', '3', 10)).toBeUndefined()
  expect(selectionFromValues('1', '30', 10)).toBeUndefined()
})

test('formats a time with one decimal and a unit', () => {
  expect(formatTime(2)).toBe('2.0 s')
})
