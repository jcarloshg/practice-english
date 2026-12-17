import type { Audio } from '../domain/audio'
import { fail, ok } from '../domain/result'
import type { SelectAudioUseCase } from '../ports/inbound/use-cases'
import type { AudioPlayer } from '../ports/outbound/audio-player'
import type { PracticeRuntime } from './practice-runtime'
import { loadFailed } from './errors'

export class SelectAudio implements SelectAudioUseCase {
  private readonly player: AudioPlayer

  private readonly runtime: PracticeRuntime | undefined

  constructor(player: AudioPlayer, runtime?: PracticeRuntime) {
    this.player = player
    this.runtime = runtime
  }

  async execute(audio: Audio) {
    try {
      const { duration } = await this.player.load(audio)
      // Changing the source resets the element speed; keep the one the user chose.
      if (this.runtime) this.player.setPlaybackRate(this.runtime.playbackRate)
      return ok({ ...audio, duration })
    } catch {
      return fail(loadFailed(audio.name))
    }
  }
}
