import { expect, test } from 'vitest'
import { FakeAudioPlayer } from '../fakes'
import { SelectAudio } from '../../application/select-audio'

const audio = { id: '1', name: 'Once 02', src: '/once.m4a' }

test('returns the audio with its duration when it loads', async () => {
  // Arrange
  const useCase = new SelectAudio(new FakeAudioPlayer({ duration: 42 }))

  // Act
  const result = await useCase.execute(audio)

  // Assert
  expect(result).toEqual({ ok: true, value: { ...audio, duration: 42 } })
})

test('reports LoadFailed when the audio cannot be loaded', async () => {
  // Arrange
  const useCase = new SelectAudio(new FakeAudioPlayer({ loadFails: true }))

  // Act
  const result = await useCase.execute(audio)

  // Assert
  expect(result).toMatchObject({ ok: false, error: { kind: 'LoadFailed' } })
})
