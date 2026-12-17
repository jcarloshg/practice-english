import type { Audio } from '../../domain/audio'

export interface WaveformSource {
  /** Samples of the first channel. Rejects when the audio cannot be fetched or decoded. */
  channelData(audio: Audio): Promise<Float32Array>
}
