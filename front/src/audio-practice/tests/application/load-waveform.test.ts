import { expect, test } from 'vitest'
import { LoadWaveform, WAVEFORM_BUCKETS } from '../../application/load-waveform'
import { FakeWaveformSource } from '../fakes'

const audio = { id: '1', name: 'Once 02', src: '/once.m4a' }

test('returns one peak per bucket', async () => {
  // Arrange
  const useCase = new LoadWaveform(new FakeWaveformSource(new Float32Array(1000).fill(0.5)))

  // Act
  const result = await useCase.execute(audio)

  // Assert
  expect(result.ok && result.value.length).toBe(WAVEFORM_BUCKETS)
})

test('fails with WaveformFailed when the source cannot decode', async () => {
  // Arrange
  const useCase = new LoadWaveform(new FakeWaveformSource())

  // Act
  const result = await useCase.execute(audio)

  // Assert
  expect(!result.ok && result.error.kind).toBe('WaveformFailed')
})
