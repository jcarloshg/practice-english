import { fail, ok } from '../domain/result'
import type { GetAudioUseCase } from '../ports/inbound/use-cases'
import type { AudioCatalog } from '../ports/outbound/audio-catalog'
import { audioNotFound, catalogUnavailable } from './errors'

export class GetAudio implements GetAudioUseCase {
  private readonly catalog: AudioCatalog

  constructor(catalog: AudioCatalog) {
    this.catalog = catalog
  }

  async execute(id: string) {
    try {
      const audio = await this.catalog.get(id)
      return audio ? ok(audio) : fail(audioNotFound())
    } catch {
      return fail(catalogUnavailable())
    }
  }
}
