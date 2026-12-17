// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { fail, ok } from '../../../domain/result'
import type { AudioPracticeUseCases } from '../../../ports/inbound/use-cases'
import { ListeningPage } from '../../../adapters/ui/ListeningPage'

afterEach(cleanup)

function fakeUseCases(overrides: Partial<AudioPracticeUseCases>): AudioPracticeUseCases {
  return {
    listAudios: { execute: async () => ok([]) },
    selectAudio: { execute: async (audio) => ok({ ...audio, duration: 30 }) },
    loadWaveform: { execute: async () => ok([0.5, 1, 0.5]) },
    configurePractice: { execute: vi.fn() },
    startPractice: { execute: vi.fn() },
    pausePractice: { execute: vi.fn() },
    resumePractice: { execute: vi.fn() },
    onSessionChange: () => () => {},
    ...overrides,
  } as AudioPracticeUseCases
}

test('shows "Not audios available" when there are no audios', async () => {
  // Arrange
  const useCases = fakeUseCases({
    listAudios: { execute: async () => fail({ kind: 'NoAudios', message: 'Not audios available' }) },
  })

  // Act
  render(<ListeningPage useCases={useCases} />)

  // Assert
  expect(await screen.findByText('Not audios available')).toBeTruthy()
})

test('shows an error message when the selected audio fails to load', async () => {
  // Arrange
  const audio = { id: '1', name: 'Once 02', src: '/once.m4a' }
  const useCases = fakeUseCases({
    listAudios: { execute: async () => ok([audio]) },
    selectAudio: { execute: async () => fail({ kind: 'LoadFailed', message: 'Could not load "Once 02"' }) },
  })
  render(<ListeningPage useCases={useCases} />)

  // Act
  const button = await screen.findByRole('button', { name: 'Once 02' })
  button.click()

  // Assert
  await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Could not load "Once 02"'))
})

test('announces invalid settings as an alert', async () => {
  // Arrange
  const audio = { id: '1', name: 'Once 02', src: '/once.m4a' }
  const useCases = fakeUseCases({
    listAudios: { execute: async () => ok([audio]) },
    configurePractice: { execute: () => fail({ kind: 'InvalidInput', field: 'tws', message: 'TWS must be a non-negative number' }) },
  })
  render(<ListeningPage useCases={useCases} />)
  const pick = await screen.findByRole('button', { name: 'Once 02' })
  pick.click()
  const play = screen.getByRole('button', { name: 'Play' })
  await waitFor(() => expect((play as HTMLButtonElement).disabled).toBe(false))

  // Act
  play.click()

  // Assert
  await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('TWS must be a non-negative number'))
})

const audio = { id: '1', name: 'Once 02', src: '/once.m4a' }

test('fills the range fields while the waveform is dragged', async () => {
  // Arrange
  const useCases = fakeUseCases({ listAudios: { execute: async () => ok([audio]) } })
  render(<ListeningPage useCases={useCases} />)
  ;(await screen.findByRole('button', { name: 'Once 02' })).click()
  const area = await screen.findByTestId('waveform-area')
  area.getBoundingClientRect = () => ({ left: 0, width: 300 }) as DOMRect

  // Act (30 s over 300 px: 10 px per second)
  fireEvent.pointerDown(area, { clientX: 20 })
  fireEvent.pointerMove(area, { clientX: 50 })

  // Assert
  expect((screen.getByLabelText(/Range start \(seconds/) as HTMLInputElement).value).toBe('2')
  expect((screen.getByLabelText(/Range end \(seconds/) as HTMLInputElement).value).toBe('5')
})

test('shows the typed range on the waveform', async () => {
  // Arrange
  const useCases = fakeUseCases({ listAudios: { execute: async () => ok([audio]) } })
  render(<ListeningPage useCases={useCases} />)
  ;(await screen.findByRole('button', { name: 'Once 02' })).click()
  await screen.findByTestId('waveform-area')

  // Act
  fireEvent.change(screen.getByLabelText(/Range start \(seconds/), { target: { value: '1' } })
  fireEvent.change(screen.getByLabelText(/Range end \(seconds/), { target: { value: '3' } })

  // Assert
  expect(screen.getByText('Selected: 1.0 s – 3.0 s')).toBeTruthy()
})

test('shows an error and keeps the form usable when the waveform fails', async () => {
  // Arrange
  const useCases = fakeUseCases({
    listAudios: { execute: async () => ok([audio]) },
    loadWaveform: { execute: async () => fail({ kind: 'WaveformFailed', message: 'Could not draw the waveform' }) },
  })
  render(<ListeningPage useCases={useCases} />)

  // Act
  ;(await screen.findByRole('button', { name: 'Once 02' })).click()

  // Assert
  await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Could not draw the waveform'))
  expect((screen.getByLabelText(/Range start \(seconds/) as HTMLInputElement).disabled).toBe(false)
})

test('starts again instead of resuming when the range changes after a pause', async () => {
  // Arrange
  const resume = vi.fn()
  const start = vi.fn()
  let notify: (state: 'paused') => void = () => {}
  const useCases = fakeUseCases({
    listAudios: { execute: async () => ok([audio]) },
    configurePractice: { execute: () => ok({ settings: { tws: 1, tra: 1 }, range: { start: 2, end: 5 } }) },
    startPractice: { execute: start },
    resumePractice: { execute: resume },
    onSessionChange: (listener) => {
      notify = listener as typeof notify
      return () => {}
    },
  })
  render(<ListeningPage useCases={useCases} />)
  ;(await screen.findByRole('button', { name: 'Once 02' })).click()
  const area = await screen.findByTestId('waveform-area')
  area.getBoundingClientRect = () => ({ left: 0, width: 300 }) as DOMRect
  const play = screen.getByRole('button', { name: 'Play' })
  await waitFor(() => expect((play as HTMLButtonElement).disabled).toBe(false))
  act(() => notify('paused'))

  // Act
  fireEvent.pointerDown(area, { clientX: 20 })
  fireEvent.pointerMove(area, { clientX: 50 })
  play.click()

  // Assert
  await waitFor(() => expect(start).toHaveBeenCalled())
  expect(resume).not.toHaveBeenCalled()
})

test('shows the script of the selected audio as word buttons', async () => {
  // Arrange
  const audio = { id: '1', name: 'According 01', src: '/a.m4a', script: 'The words and then' }
  const useCases = fakeUseCases({
    listAudios: { execute: async () => ok([audio]) },
    registerWordClick: { execute: async () => ok(1) },
  })
  render(<ListeningPage useCases={useCases} />)

  // Act
  fireEvent.click(await screen.findByText('According 01'))

  // Assert
  expect(await screen.findByRole('button', { name: 'words' })).toBeTruthy()
})

test('puts the primary Play action in the practice settings card', () => {
  // Arrange / Act
  render(<ListeningPage useCases={fakeUseCases({})} />)
  // Assert
  const card = screen.getByRole('region', { name: 'Practice settings' })
  expect(card.contains(screen.getByRole('button', { name: 'Play' }))).toBe(true)
  expect(screen.getByRole('banner').contains(screen.getByRole('button', { name: 'Play' }))).toBe(false)
})

test('shows a placeholder for the script until an audio is selected', () => {
  // Arrange / Act
  render(<ListeningPage useCases={fakeUseCases({})} />)
  // Assert
  expect(screen.getByText('The waveform and the script appear here after you select an audio.')).toBeTruthy()
})

test('starts TWS and TRA at 3', () => {
  // Arrange / Act
  render(<ListeningPage useCases={fakeUseCases({})} />)
  // Assert
  expect((screen.getByLabelText(/TWS/) as HTMLInputElement).value).toBe('3')
  expect((screen.getByLabelText(/TRA/) as HTMLInputElement).value).toBe('3')
})
