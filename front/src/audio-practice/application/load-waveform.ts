import type { Audio } from '../domain/audio'
import { fail, ok } from '../domain/result'
import { reducePeaks } from '../domain/waveform'
import type { LoadWaveformUseCase } from '../ports/inbound/use-cases'
import type { WaveformSource } from '../ports/outbound/waveform-source'
import { waveformFailed } from './errors'

export const WAVEFORM_BUCKETS = 200

export class LoadWaveform implements LoadWaveformUseCase {
  private readonly source: WaveformSource

  constructor(source: WaveformSource) {
    this.source = source
  }

  async execute(audio: Audio) {
    try {
      return ok(reducePeaks(await this.source.channelData(audio), WAVEFORM_BUCKETS))
    } catch {
      return fail(waveformFailed(audio.name))
    }
  }
}
