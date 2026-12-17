// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { fail, ok } from '../../../domain/result'
import type { AudioManagementUseCases } from '../../../ports/inbound/use-cases'
import { ManageAudiosPage } from '../../../adapters/ui/ManageAudiosPage'
import { unavailable } from '../../../domain/errors'
import { createWrapper } from '../../../../tests/query-test-utils'

afterEach(cleanup)

const audios = [
  { id: '1', name: 'At the entrance', script: 'Good morning' },
  { id: '2', name: 'Once 02', script: 'Hello there' },
]

function setup(overrides: Partial<AudioManagementUseCases> = {}) {
  const useCases: AudioManagementUseCases = {
    list: { execute: vi.fn(async () => ok(audios)) },
    create: { execute: vi.fn(async () => ok(audios[0])) },
    update: { execute: vi.fn(async () => ok(audios[0])) },
    remove: { execute: vi.fn(async () => ok(undefined)) },
    ...overrides,
  }
  const Wrapper = createWrapper({ audioManagement: useCases })
  render(
    <Wrapper>
      <ManageAudiosPage />
    </Wrapper>,
  )
  return useCases
}

test('lists all audios with title and id', async () => {
  setup()
  await screen.findByText('At the entrance')
  expect(screen.getByText('Once 02')).toBeTruthy()
  expect(screen.getByText('#2')).toBeTruthy()
})

test('shows a loading placeholder, then the error with retry', async () => {
  // Arrange
  const execute = vi.fn().mockResolvedValueOnce(fail(unavailable())).mockResolvedValueOnce(ok(audios))
  const Wrapper = createWrapper({ audioManagement: { list: { execute } } as unknown as AudioManagementUseCases })
  render(
    <Wrapper>
      <ManageAudiosPage />
    </Wrapper>,
  )
  expect(screen.getByRole('status', { name: 'Loading audios' })).toBeTruthy()
  // Act
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))
  // Assert
  await screen.findByText('Once 02')
})

test('shows an empty state with the next action', async () => {
  setup({ list: { execute: async () => ok([]) } })
  await screen.findByText(/no audios yet/)
  expect(screen.getByRole('button', { name: /Add audio/ })).toBeTruthy()
})

test.each([
  ['entrance', ['At the entrance']],
  ['2', ['Once 02']],
  ['HELLO', ['Once 02']],
])('searching "%s" filters by title, id or script word', async (query, expected) => {
  setup()
  await screen.findByText('Once 02')
  fireEvent.change(screen.getByLabelText('Search audios'), { target: { value: query } })
  const visible = screen.getAllByRole('listitem').map((li) => audios.find((a) => li.textContent?.includes(a.name))?.name)
  expect(visible).toEqual(expected)
})

test('a search with no match offers to clear it', async () => {
  setup()
  await screen.findByText('Once 02')
  fireEvent.change(screen.getByLabelText('Search audios'), { target: { value: 'zzz' } })
  fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
  expect(screen.getAllByRole('listitem')).toHaveLength(2)
})

test('edits the script and reports what changed', async () => {
  // Arrange
  const useCases = setup()
  await screen.findByText('Once 02')
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Edit Once 02' }))
  fireEvent.change(screen.getByLabelText('Script'), { target: { value: 'New text' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
  // Assert
  await waitFor(() => expect(useCases.update.execute).toHaveBeenCalledWith('2', { script: 'New text', file: undefined }))
  await screen.findByText(/Saved/)
})

test('replaces the audio file', async () => {
  // Arrange
  const useCases = setup()
  await screen.findByText('Once 02')
  const file = new File(['x'], 'new.mp3')
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Edit Once 02' }))
  fireEvent.change(screen.getByLabelText('Replace audio file (optional)'), { target: { files: [file] } })
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
  // Assert
  await waitFor(() => expect(useCases.update.execute).toHaveBeenCalledWith('2', { script: 'Hello there', file }))
})

test('creates an audio and keeps the form with the error when it fails', async () => {
  // Arrange
  const create = vi.fn().mockResolvedValueOnce(fail({ kind: 'AlreadyExists', message: 'Title taken' }))
  setup({ create: { execute: create } })
  await screen.findByText('Once 02')
  const file = new File(['x'], 'a.mp3')
  // Act
  fireEvent.click(screen.getByRole('button', { name: /Add audio/ }))
  fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'New one' } })
  fireEvent.change(screen.getByLabelText('Audio file'), { target: { files: [file] } })
  fireEvent.submit(screen.getByRole('form', { name: 'Add audio' }))
  // Assert
  await screen.findByText('Title taken')
  expect(create).toHaveBeenCalledWith({ title: 'New one', file, script: '' })
  expect((screen.getByLabelText('Title') as HTMLInputElement).value).toBe('New one')
})

test('delete asks for confirmation first and can be cancelled', async () => {
  // Arrange
  const useCases = setup()
  await screen.findByText('Once 02')
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Delete Once 02' }))
  fireEvent.click(screen.getByRole('button', { name: 'Keep' }))
  // Assert
  expect(useCases.remove.execute).not.toHaveBeenCalled()
  expect(screen.getByRole('button', { name: 'Delete Once 02' })).toBeTruthy()
})

test('confirmed delete removes the audio and reloads the list', async () => {
  // Arrange
  const useCases = setup()
  await screen.findByText('Once 02')
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Delete Once 02' }))
  fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }))
  // Assert
  await waitFor(() => expect(useCases.remove.execute).toHaveBeenCalledWith('2'))
  await screen.findByText(/Deleted "Once 02"/)
  expect(useCases.list.execute).toHaveBeenCalledTimes(2)
})

test('opens a modal dialog with the form when Add audio is pressed', async () => {
  // Arrange
  setup()
  await screen.findByText('At the entrance')
  // Act
  fireEvent.click(screen.getByRole('button', { name: /Add audio/ }))
  // Assert
  const dialog = screen.getByRole('dialog', { name: 'Add audio' })
  expect(dialog.getAttribute('aria-modal')).toBe('true')
  expect(dialog.contains(screen.getByLabelText('Title'))).toBe(true)
  expect(document.activeElement).toBe(screen.getByLabelText('Title'))
})

test('opens the edit form in a modal dialog', async () => {
  // Arrange
  setup()
  await screen.findByText('At the entrance')
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Edit At the entrance' }))
  // Assert
  expect(screen.getByRole('dialog', { name: 'Edit At the entrance' })).toBeTruthy()
})

test('closes the modal with Escape and with the close button', async () => {
  // Arrange
  setup()
  await screen.findByText('At the entrance')
  fireEvent.click(screen.getByRole('button', { name: /Add audio/ }))
  // Act
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
  // Assert
  expect(screen.queryByRole('dialog')).toBeNull()
  // Act
  fireEvent.click(screen.getByRole('button', { name: /Add audio/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Close' }))
  // Assert
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('a failed save keeps the form input and shows the error', async () => {
  // Arrange
  setup({ update: { execute: vi.fn(async () => fail(unavailable())) } })
  await screen.findByText('Once 02')
  fireEvent.click(screen.getByRole('button', { name: 'Edit Once 02' }))
  fireEvent.change(screen.getByLabelText('Script'), { target: { value: 'Keep me' } })
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
  // Assert
  expect((await screen.findByRole('alert')).textContent).toContain('Could not reach the audio service')
  expect((screen.getByLabelText('Script') as HTMLTextAreaElement).value).toBe('Keep me')
  expect((screen.getByRole('button', { name: 'Save changes' }) as HTMLButtonElement).disabled).toBe(false)
})

test('the save button is disabled while saving', async () => {
  // Arrange
  setup({ update: { execute: vi.fn(() => new Promise<never>(() => {})) } })
  await screen.findByText('Once 02')
  fireEvent.click(screen.getByRole('button', { name: 'Edit Once 02' }))
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
  // Assert
  await waitFor(() => expect((screen.getByRole('button', { name: 'Saving…' }) as HTMLButtonElement).disabled).toBe(true))
})

test('a failed delete is announced as an error', async () => {
  // Arrange
  setup({ remove: { execute: vi.fn(async () => fail(unavailable())) } })
  await screen.findByText('Once 02')
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Delete Once 02' }))
  fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }))
  // Assert
  expect((await screen.findByRole('alert')).textContent).toContain('Could not reach')
})

test('shows an empty state when there are no audios', async () => {
  // Arrange / Act
  setup({ list: { execute: vi.fn(async () => ok([])) } })
  // Assert
  expect(await screen.findByText(/There are no audios yet/)).toBeTruthy()
})
