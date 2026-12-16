// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { fail, ok } from '../../../domain/result'
import type { AudioPracticeUseCases } from '../../../ports/inbound/use-cases'
import { ListeningPage } from '../../../adapters/ui/ListeningPage'

afterEach(cleanup)

function fakeUseCases(overrides: Partial<AudioPracticeUseCases>): AudioPracticeUseCases {
  return {
    listAudios: { execute: async () => ok([]) },
    selectAudio: { execute: async (audio) => ok({ ...audio, duration: 30 }) },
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
