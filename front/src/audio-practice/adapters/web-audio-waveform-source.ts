import type { Audio } from '../domain/audio'
import type { WaveformSource } from '../ports/outbound/waveform-source'

interface Decoder {
  decodeAudioData(data: ArrayBuffer): Promise<{ getChannelData(channel: number): Float32Array }>
}

export class WebAudioWaveformSource implements WaveformSource {
  private readonly fetchFile: (url: string) => Promise<Pick<Response, 'ok' | 'arrayBuffer'>>
  private readonly createDecoder: () => Decoder

  constructor(
    fetchFile: (url: string) => Promise<Pick<Response, 'ok' | 'arrayBuffer'>> = (url) => fetch(url),
    createDecoder: () => Decoder = () => new AudioContext(),
  ) {
    this.fetchFile = fetchFile
    this.createDecoder = createDecoder
  }

  async channelData(audio: Audio): Promise<Float32Array> {
    const response = await this.fetchFile(audio.src)
    if (!response.ok) throw new Error(`Cannot fetch ${audio.src}`)
    const buffer = await this.createDecoder().decodeAudioData(await response.arrayBuffer())
    return buffer.getChannelData(0)
  }
}
