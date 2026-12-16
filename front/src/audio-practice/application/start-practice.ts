import { createSession, start } from '../domain/practice-session'
import type { StartPracticeInput, StartPracticeUseCase } from '../ports/inbound/use-cases'
import type { AudioPlayer } from '../ports/outbound/audio-player'
import type { Timer } from '../ports/outbound/timer'
import { runPracticeLoop } from './practice-loop'
import type { PracticeRuntime } from './practice-runtime'

export class StartPractice implements StartPracticeUseCase {
  private readonly player: AudioPlayer
  private readonly timer: Timer
  private readonly runtime: PracticeRuntime

  constructor(player: AudioPlayer, timer: Timer, runtime: PracticeRuntime) {
    this.player = player
    this.timer = timer
    this.runtime = runtime
  }

  async execute(input: StartPracticeInput) {
    this.runtime.controller?.abort()
    const started = start(createSession(input))
    if (!started.ok) return

    const controller = new AbortController()
    this.runtime.controller = controller
    this.runtime.update(started.value)
    await runPracticeLoop(this.runtime, this.player, this.timer, controller.signal)
  }
}
