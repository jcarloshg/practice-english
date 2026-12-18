// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { fail, ok } from '../../../domain/result'
import type { AudioPracticeUseCases } from '../../../ports/inbound/use-cases'
import { ListeningPage } from '../../../adapters/ui/ListeningPage'
import { createWrapper } from '../../../../tests/query-test-utils'

afterEach(cleanup)

function renderPage(useCases: AudioPracticeUseCases, requestedId?: string) {
  const Wrapper = createWrapper({ audioPractice: useCases })
  return render(
    <Wrapper>
      <ListeningPage requestedId={requestedId} />
    </Wrapper>,
  )
}

function fakeUseCases(overrides: Partial<AudioPracticeUseCases>): AudioPracticeUseCases {
  return {
    listAudios: { execute: async () => ok([]) },
    getAudio: { execute: async () => fail({ kind: 'AudioNotFound', message: 'That audio does not exist anymore.' }) },
    selectAudio: { execute: async (audio) => ok({ ...audio, duration: 30 }) },
    loadWaveform: { execute: async () => ok([0.5, 1, 0.5]) },
    configurePractice: { execute: vi.fn() },
    startPractice: { execute: vi.fn() },
    pausePractice: { execute: vi.fn() },
    resumePractice: { execute: vi.fn() },
    setPlaybackRate: { execute: (rate: unknown) => ok(rate as number) },
    updatePractice: { execute: () => ok(undefined) },
    stopPractice: { execute: vi.fn() },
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
  renderPage(useCases)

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
  renderPage(useCases)

  // Act
  const button = await screen.findByRole('button', { name: /^Once 02/ })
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
  renderPage(useCases)
  const pick = await screen.findByRole('button', { name: /^Once 02/ })
  pick.click()
  // The card is replaced when the audio is selected, so look the button up again.
  await waitFor(() => expect((screen.getByRole('button', { name: 'Play' }) as HTMLButtonElement).disabled).toBe(false))

  // Act
  screen.getByRole('button', { name: 'Play' }).click()

  // Assert
  await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('TWS must be a non-negative number'))
})

const audio = { id: '1', name: 'Once 02', src: '/once.m4a' }

test('fills the range fields while the waveform is dragged', async () => {
  // Arrange
  const useCases = fakeUseCases({ listAudios: { execute: async () => ok([audio]) } })
  renderPage(useCases)
  ;(await screen.findByRole('button', { name: /^Once 02/ })).click()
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
  renderPage(useCases)
  ;(await screen.findByRole('button', { name: /^Once 02/ })).click()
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
  renderPage(useCases)

  // Act
  ;(await screen.findByRole('button', { name: /^Once 02/ })).click()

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
  renderPage(useCases)
  ;(await screen.findByRole('button', { name: /^Once 02/ })).click()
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
  renderPage(useCases)

  // Act
  fireEvent.click(await screen.findByText('According 01'))

  // Assert
  expect(await screen.findByRole('button', { name: 'words' })).toBeTruthy()
})

test('puts the primary Play action in the Read along card', () => {
  // Arrange / Act
  renderPage(fakeUseCases({}))
  // Assert
  const card = screen.getByRole('region', { name: 'Read along' })
  expect(card.contains(screen.getByRole('button', { name: 'Play' }))).toBe(true)
  expect(screen.getByRole('banner').contains(screen.getByRole('button', { name: 'Play' }))).toBe(false)
})

test('shows a placeholder for the script until an audio is selected', () => {
  // Arrange / Act
  renderPage(fakeUseCases({}))
  // Assert
  expect(screen.getByText('The waveform and the script appear here after you select an audio.')).toBeTruthy()
})

test('starts TWS and TRA at 3', () => {
  // Arrange / Act
  renderPage(fakeUseCases({}))
  // Assert
  expect((screen.getByLabelText(/TWS/) as HTMLInputElement).value).toBe('3')
  expect((screen.getByLabelText(/TRA/) as HTMLInputElement).value).toBe('3')
})

test('requests the audio from the link through its id and selects it', async () => {
  // Arrange
  const audio = { id: '7', name: 'Seven', src: '/7.m4a', script: 'Hello there' }
  const getAudio = { execute: vi.fn(async () => ok(audio)) }
  const selectAudio = { execute: vi.fn(async (a) => ok({ ...a, duration: 30 })) }
  // Act
  renderPage(fakeUseCases({ getAudio, selectAudio }), '7')
  // Assert
  await waitFor(() => expect(selectAudio.execute).toHaveBeenCalledWith(audio))
  expect(getAudio.execute).toHaveBeenCalledWith('7')
  expect(await screen.findByRole('button', { name: 'Hello' })).toBeTruthy()
})

test('shows an error when the requested audio does not exist', async () => {
  // Arrange / Act
  renderPage(fakeUseCases({}), '99')
  // Assert
  expect((await screen.findByRole('alert')).textContent).toContain('does not exist')
})

test('sets the speed from the slider with the keyboard', async () => {
  // Arrange
  const setPlaybackRate = vi.fn((rate: unknown) => ok(rate as number))
  renderPage(fakeUseCases({ setPlaybackRate: { execute: setPlaybackRate } }))

  // Act
  fireEvent.keyDown(screen.getByRole('slider', { name: /^Speed/ }), { key: 'ArrowRight' })

  // Assert
  expect(setPlaybackRate).toHaveBeenCalledWith(1.1)
  expect(screen.getByText('1.1x')).toBeTruthy()
})

test('stops the audio when the user leaves the page', () => {
  // Arrange
  const stop = vi.fn()
  const { unmount } = renderPage(fakeUseCases({ stopPractice: { execute: stop } }))

  // Act
  unmount()

  // Assert
  expect(stop).toHaveBeenCalled()
})

test('updates the running cycle when TWS changes while playing', async () => {
  // Arrange
  const update = vi.fn(() => ok(undefined))
  let notify: (state: 'playing') => void = () => {}
  const useCases = fakeUseCases({
    listAudios: { execute: async () => ok([audio]) },
    updatePractice: { execute: update },
    onSessionChange: (listener) => {
      notify = listener as typeof notify
      return () => {}
    },
  })
  renderPage(useCases)
  ;(await screen.findByRole('button', { name: /^Once 02/ })).click()
  await waitFor(() => expect((screen.getByRole('button', { name: 'Play' }) as HTMLButtonElement).disabled).toBe(false))
  act(() => notify('playing'))

  // Act
  fireEvent.change(screen.getByLabelText(/TWS/), { target: { value: '5' } })

  // Assert
  expect(update).toHaveBeenCalledWith(expect.objectContaining({ tws: '5' }))
})

test('does not update a cycle that is not running', async () => {
  // Arrange
  const update = vi.fn(() => ok(undefined))
  renderPage(fakeUseCases({ updatePractice: { execute: update } }))

  // Act
  fireEvent.change(screen.getByLabelText(/TWS/), { target: { value: '5' } })

  // Assert
  expect(update).not.toHaveBeenCalled()
})

test('shows the error when a live change is invalid', async () => {
  // Arrange
  let notify: (state: 'playing') => void = () => {}
  const useCases = fakeUseCases({
    listAudios: { execute: async () => ok([audio]) },
    updatePractice: { execute: () => fail({ kind: 'InvalidInput', field: 'tws', message: 'TWS must be a number greater than 0' }) },
    onSessionChange: (listener) => {
      notify = listener as typeof notify
      return () => {}
    },
  })
  renderPage(useCases)
  ;(await screen.findByRole('button', { name: /^Once 02/ })).click()
  await waitFor(() => expect((screen.getByRole('button', { name: 'Play' }) as HTMLButtonElement).disabled).toBe(false))
  act(() => notify('playing'))

  // Act
  fireEvent.change(screen.getByLabelText(/TWS/), { target: { value: '0' } })

  // Assert
  expect(await screen.findByText('TWS must be a number greater than 0')).toBeTruthy()
})

test('orders the regions: read along, practice settings, audios', () => {
  // Arrange / Act
  renderPage(fakeUseCases({}))
  // Assert
  const regions = screen.getAllByRole('region').map((r) => r.getAttribute('aria-labelledby'))
  expect(regions.indexOf('script-heading')).toBeLessThan(regions.indexOf('practice-heading'))
  expect(regions.indexOf('practice-heading')).toBeLessThan(regions.indexOf('audios-heading'))
})

test('Next and Previous move the selection through the audios', async () => {
  // Arrange
  const list = [
    { id: '1', name: 'Once 01', src: '/1.m4a' },
    { id: '2', name: 'Once 02', src: '/2.m4a' },
    { id: '3', name: 'Once 03', src: '/3.m4a' },
  ]
  renderPage(fakeUseCases({ listAudios: { execute: async () => ok(list) } }))
  const next = () => screen.getByRole('button', { name: 'Next' }) as HTMLButtonElement
  const previous = () => screen.getByRole('button', { name: 'Previous' }) as HTMLButtonElement
  const pressed = (name: RegExp) => screen.getByRole('button', { name }).getAttribute('aria-pressed')
  await screen.findByRole('button', { name: /^Once 01/ })
  // Assert: nothing selected
  expect(next().disabled).toBe(true)
  expect(previous().disabled).toBe(true)
  // Act
  ;(screen.getByRole('button', { name: /^Once 01/ })).click()
  await waitFor(() => expect(next().disabled).toBe(false))
  // Assert: first audio has no previous
  expect(previous().disabled).toBe(true)
  // Act
  next().click()
  await waitFor(() => expect(pressed(/^Once 02/)).toBe('true'))
  next().click()
  await waitFor(() => expect(pressed(/^Once 03/)).toBe('true'))
  // Assert: last audio has no next
  expect(next().disabled).toBe(true)
  // Act
  previous().click()
  await waitFor(() => expect(pressed(/^Once 02/)).toBe('true'))
})

test('puts Previous, Play and Next in the Read along card, not in the practice settings', async () => {
  // Arrange / Act
  renderPage(fakeUseCases({}))
  // Assert
  const script = screen.getByRole('region', { name: 'Read along' })
  const practice = screen.getByRole('region', { name: 'Practice settings' })
  for (const name of ['Previous', 'Play', 'Next'])
    expect(script.contains(screen.getByRole('button', { name }))).toBe(true)
  expect(practice.querySelectorAll('button').length).toBe(0)
})

test('shows the status in the Read along card title row', () => {
  // Arrange / Act
  renderPage(fakeUseCases({}))
  // Assert
  const script = screen.getByRole('region', { name: 'Read along' })
  expect(script.querySelector('[data-slot="card-header"]')?.textContent).toContain('Status: Idle')
})
