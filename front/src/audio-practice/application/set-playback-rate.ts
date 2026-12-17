import { createPlaybackRate } from '../domain/playback-rate'
import type { SetPlaybackRateUseCase } from '../ports/inbound/use-cases'
import type { AudioPlayer } from '../ports/outbound/audio-player'
import type { PracticeRuntime } from './practice-runtime'

export class SetPlaybackRate implements SetPlaybackRateUseCase {
  private readonly player: AudioPlayer
  private readonly runtime: PracticeRuntime

  constructor(player: AudioPlayer, runtime: PracticeRuntime) {
    this.player = player
    this.runtime = runtime
  }

  execute(input: unknown) {
    const rate = createPlaybackRate(input)
    if (!rate.ok) return rate
    this.runtime.playbackRate = rate.value
    this.player.setPlaybackRate(rate.value)
    return rate
  }
}
