import type { Audio } from '../domain/audio'
import { fail, ok } from '../domain/result'
import type { SelectAudioUseCase } from '../ports/inbound/use-cases'
import type { AudioPlayer } from '../ports/outbound/audio-player'
import { loadFailed } from './errors'

export class SelectAudio implements SelectAudioUseCase {
  private readonly player: AudioPlayer

  constructor(player: AudioPlayer) {
    this.player = player
  }

  async execute(audio: Audio) {
    try {
      const { duration } = await this.player.load(audio)
      return ok({ ...audio, duration })
    } catch {
      return fail(loadFailed(audio.name))
    }
  }
}
