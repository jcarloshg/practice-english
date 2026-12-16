import { resume } from '../domain/practice-session'
import type { ResumePracticeUseCase } from '../ports/inbound/use-cases'
import type { AudioPlayer } from '../ports/outbound/audio-player'
import type { Timer } from '../ports/outbound/timer'
import { runPracticeLoop } from './practice-loop'
import type { PracticeRuntime } from './practice-runtime'

export class ResumePractice implements ResumePracticeUseCase {
  private readonly player: AudioPlayer
  private readonly timer: Timer
  private readonly runtime: PracticeRuntime

  constructor(player: AudioPlayer, timer: Timer, runtime: PracticeRuntime) {
    this.player = player
    this.timer = timer
    this.runtime = runtime
  }

  async execute() {
    const session = this.runtime.session
    if (!session) return
    const resumed = resume(session)
    if (!resumed.ok) return

    const controller = new AbortController()
    this.runtime.controller = controller
    this.runtime.update(resumed.value)
    await runPracticeLoop(this.runtime, this.player, this.timer, controller.signal)
  }
}
