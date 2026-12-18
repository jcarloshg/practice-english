// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { AudioList } from '../../../adapters/ui/AudioList'

afterEach(cleanup)

const audios = [
  { id: '1', name: 'Once 01', src: '/1.m4a' },
  { id: '2', name: 'Once 02', src: '/2.m4a' },
]

test('marks the selected audio with text, not only colour', () => {
  // Arrange / Act
  render(<AudioList audios={audios} selectedId="2" onSelect={() => {}} />)
  // Assert
  const selected = screen.getByRole('button', { name: /^Once 02/ })
  expect(selected.getAttribute('aria-pressed')).toBe('true')
  expect(selected.textContent).toContain('Selected')
  const other = screen.getByRole('button', { name: /^Once 01/ })
  expect(other.getAttribute('aria-pressed')).toBe('false')
  expect(other.textContent).not.toContain('Selected')
})

test('calls onSelect with the clicked audio', () => {
  // Arrange
  const picked: string[] = []
  render(<AudioList audios={audios} onSelect={(a) => picked.push(a.id)} />)
  // Act
  screen.getByRole('button', { name: /^Once 01/ }).click()
  // Assert
  expect(picked).toEqual(['1'])
})

test('explains the empty list and offers the next step', () => {
  // Arrange / Act
  render(<AudioList audios={[]} onSelect={() => {}} />)
  // Assert
  expect(screen.getByText(/Add an audio file/)).toBeTruthy()
})

test('shows a loading placeholder while audios load', () => {
  // Arrange / Act
  render(<AudioList audios={[]} loading onSelect={() => {}} />)
  // Assert
  expect(screen.getByRole('status', { name: 'Loading audios' })).toBeTruthy()
  expect(screen.queryByText(/Add an audio file/)).toBeNull()
})

test('filters the audios by title, id or script', () => {
  // Arrange
  const withScripts = [
    { id: '1', name: 'Once 01', src: '/1.m4a', script: 'hello there' },
    { id: '2', name: 'Once 02', src: '/2.m4a', script: 'good bye' },
  ]
  render(<AudioList audios={withScripts} onSelect={() => {}} />)
  // Act
  fireEvent.change(screen.getByLabelText('Search audios'), { target: { value: 'bye' } })
  // Assert
  expect(screen.queryByRole('button', { name: /^Once 01/ })).toBeNull()
  expect(screen.getByRole('button', { name: /^Once 02/ })).toBeTruthy()
})

test('has one control per audio and no preview buttons', () => {
  // Arrange / Act
  render(<AudioList audios={audios} onSelect={() => {}} />)
  // Assert
  expect(screen.queryByRole('button', { name: /^Play / })).toBeNull()
  expect(screen.getAllByRole('listitem').every((li) => li.querySelectorAll('button').length === 1)).toBe(true)
})
