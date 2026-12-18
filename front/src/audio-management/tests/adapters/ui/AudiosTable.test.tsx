// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { AudiosTable } from '../../../adapters/ui/AudiosTable'

afterEach(cleanup)

const audios = [
  { id: '7', name: 'At the entrance', script: 'Good morning', updatedAt: '2026-12-17T10:30:00+00:00' },
  { id: '12', name: 'Old one', script: '' },
]

function setup(props: Partial<Parameters<typeof AudiosTable>[0]> = {}) {
  const handlers = { onEdit: vi.fn(), onAskDelete: vi.fn(), onCancelDelete: vi.fn(), onConfirmDelete: vi.fn() }
  render(<AudiosTable audios={audios} deleting={false} {...handlers} {...props} />)
  return handlers
}

test('shows ID, title and last updated columns', () => {
  setup()
  expect(screen.getByRole('columnheader', { name: 'ID' })).toBeTruthy()
  expect(screen.getByRole('columnheader', { name: 'Last updated' })).toBeTruthy()
  const row = screen.getByRole('row', { name: /At the entrance/ })
  expect(within(row).getByRole('cell', { name: '7' })).toBeTruthy()
  expect(row.querySelector('time')?.getAttribute('datetime')).toBe('2026-12-17T10:30:00+00:00')
})

test('says Unknown when an audio has no date', () => {
  setup()
  expect(within(screen.getByRole('row', { name: /Old one/ })).getByText('Unknown')).toBeTruthy()
})

test('emits edit and delete requests for the row', () => {
  const h = setup()
  fireEvent.click(screen.getByRole('button', { name: 'Edit At the entrance' }))
  fireEvent.click(screen.getByRole('button', { name: 'Delete Old one' }))
  expect(h.onEdit).toHaveBeenCalledWith(audios[0])
  expect(h.onAskDelete).toHaveBeenCalledWith(audios[1])
})

test('asks for confirmation in the row being deleted', () => {
  const h = setup({ confirmingId: '7' })
  fireEvent.click(screen.getByRole('button', { name: /Confirm delete/ }))
  expect(h.onConfirmDelete).toHaveBeenCalledWith(audios[0])
})
