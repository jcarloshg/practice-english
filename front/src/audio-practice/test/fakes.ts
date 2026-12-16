import type { Audio } from '../domain/audio'
import type { Range } from '../domain/range'
import type { AudioCatalog } from '../ports/outbound/audio-catalog'
import type { AudioPlayer } from '../ports/outbound/audio-player'
import type { Timer } from '../ports/outbound/timer'

export class FakeAudioCatalog implements AudioCatalog {
  private readonly audios: Audio[]

  constructor(audios: Audio[] = []) {
    this.audios = audios
  }
  async list() {
    return this.audios
  }
}

export class FakeAudioPlayer implements AudioPlayer {
  readonly played: Range[] = []
  private readonly options: { duration?: number; loadFails?: boolean }

  constructor(options: { duration?: number; loadFails?: boolean } = {}) {
    this.options = options
  }

  async load() {
    if (this.options.loadFails) throw new Error('cannot load')
    return { duration: this.options.duration ?? 30 }
  }
  async playRange(range: Range, signal: AbortSignal) {
    if (signal.aborted) return 'aborted' as const
    this.played.push(range)
    return 'ended' as const
  }
  pause() {}
  async resume() {}
  position() {
    return 0
  }
}

export class FakeTimer implements Timer {
  readonly waits: number[] = []
  async wait(seconds: number, signal: AbortSignal) {
    if (signal.aborted) return 'aborted' as const
    this.waits.push(seconds)
    return 'elapsed' as const
  }
}
