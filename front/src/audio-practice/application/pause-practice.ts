import { pause } from '../domain/practice-session'
import type { PausePracticeUseCase } from '../ports/inbound/use-cases'
import type { AudioPlayer } from '../ports/outbound/audio-player'
import type { PracticeRuntime } from './practice-runtime'

export class PausePractice implements PausePracticeUseCase {
  private readonly player: AudioPlayer
  private readonly runtime: PracticeRuntime

  constructor(player: AudioPlayer, runtime: PracticeRuntime) {
    this.player = player
    this.runtime = runtime
  }

  execute() {
    const session = this.runtime.session
    if (!session) return
    // Read the position before aborting so the player still reports where it was.
    const paused = pause(session, this.player.position())
    if (!paused.ok) return

    this.runtime.controller?.abort()
    this.player.pause()
    this.runtime.update(paused.value)
  }
}
