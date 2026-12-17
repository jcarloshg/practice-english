import { expect, test } from 'vitest'
import { WebAudioWaveformSource } from '../../adapters/web-audio-waveform-source'

const audio = { id: '1', name: 'Once 02', src: '/once.m4a' }
const samples = new Float32Array([0.1, 0.2])
const goodFetch = async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) })
const decoder = { decodeAudioData: async () => ({ getChannelData: () => samples }) }

test('returns the first channel of the decoded audio', async () => {
  // Arrange
  const source = new WebAudioWaveformSource(goodFetch, () => decoder)

  // Act
  const data = await source.channelData(audio)

  // Assert
  expect(data).toBe(samples)
})

test('rejects when the file cannot be fetched', async () => {
  // Arrange
  const source = new WebAudioWaveformSource(async () => ({ ok: false, arrayBuffer: async () => new ArrayBuffer(0) }), () => decoder)

  // Act / Assert
  await expect(source.channelData(audio)).rejects.toThrow()
})

test('rejects when the audio cannot be decoded', async () => {
  // Arrange
  const broken = { decodeAudioData: async () => Promise.reject(new Error('bad')) }
  const source = new WebAudioWaveformSource(goodFetch, () => broken)

  // Act / Assert
  await expect(source.channelData(audio)).rejects.toThrow()
})
