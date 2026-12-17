import type { StopPracticeUseCase } from '../ports/inbound/use-cases'
import type { AudioPlayer } from '../ports/outbound/audio-player'
import type { PracticeRuntime } from './practice-runtime'

export class StopPractice implements StopPracticeUseCase {
  private readonly player: AudioPlayer
  private readonly runtime: PracticeRuntime

  constructor(player: AudioPlayer, runtime: PracticeRuntime) {
    this.player = player
    this.runtime = runtime
  }

  execute() {
    this.runtime.controller?.abort()
    this.runtime.controller = undefined
    this.player.pause()
    this.runtime.clear()
  }
}
