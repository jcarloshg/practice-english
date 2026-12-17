import type { Audio } from '../domain/audio'
import type { Range } from '../domain/range'
import type { AudioCatalog } from '../ports/outbound/audio-catalog'
import type { AudioPlayer } from '../ports/outbound/audio-player'
import type { Timer } from '../ports/outbound/timer'
import type { WaveformSource } from '../ports/outbound/waveform-source'

const untilAborted = (signal: AbortSignal) =>
  new Promise<'aborted'>((resolve) => {
    if (signal.aborted) return resolve('aborted')
    signal.addEventListener('abort', () => resolve('aborted'), { once: true })
  })

// Yields so queued promise callbacks (the loop) can run.
export const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

export class FakeAudioCatalog implements AudioCatalog {
  private readonly audios: Audio[]

  constructor(audios: Audio[] = []) {
    this.audios = audios
  }
  async list() {
    return this.audios
  }
  async get(id: string) {
    return this.audios.find((audio) => audio.id === id)
  }
}

interface FakePlayerOptions {
  duration?: number
  loadFails?: boolean
  /** Plays that finish instantly; later ones stay playing until aborted. Default: all finish. */
  instantPlays?: number
  position?: number
}

export class FakeAudioPlayer implements AudioPlayer {
  readonly played: Range[] = []
  pauseCalls = 0
  private readonly options: FakePlayerOptions

  constructor(options: FakePlayerOptions = {}) {
    this.options = options
  }

  async load() {
    if (this.options.loadFails) throw new Error('cannot load')
    return { duration: this.options.duration ?? 30 }
  }
  readonly rates: number[] = []
  /** Reads the live range of the last play, like the real player does on each frame. */
  currentRange: (() => Range) | undefined

  setPlaybackRate(rate: number) {
    this.rates.push(rate)
  }
  async playRange(range: Range | (() => Range), signal: AbortSignal) {
    if (signal.aborted) return 'aborted' as const
    this.currentRange = typeof range === 'function' ? range : () => range
    this.played.push(this.currentRange())
    if (this.played.length > (this.options.instantPlays ?? Infinity)) return untilAborted(signal)
    await Promise.resolve()
    return 'ended' as const
  }
  pause() {
    this.pauseCalls += 1
  }
  position() {
    return this.options.position ?? 0
  }
}

export class FakeTimer implements Timer {
  readonly waits: number[] = []
  private readonly elapsingWaits: number

  /** The first `elapsingWaits` waits elapse; later ones stay pending until aborted. */
  constructor(elapsingWaits = Infinity) {
    this.elapsingWaits = elapsingWaits
  }
  async wait(seconds: number, signal: AbortSignal) {
    if (signal.aborted) return 'aborted' as const
    this.waits.push(seconds)
    if (this.waits.length > this.elapsingWaits) return untilAborted(signal)
    await Promise.resolve()
    return 'elapsed' as const
  }
}

export class FakeWaveformSource implements WaveformSource {
  private readonly samples: Float32Array | undefined

  /** Pass no samples to make the source fail. */
  constructor(samples?: Float32Array) {
    this.samples = samples
  }
  async channelData() {
    if (!this.samples) throw new Error('cannot decode')
    return this.samples
  }
}
