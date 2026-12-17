import { fail, ok } from '../domain/result'
import type { ListAudiosUseCase } from '../ports/inbound/use-cases'
import type { AudioCatalog } from '../ports/outbound/audio-catalog'
import { catalogUnavailable, noAudios } from './errors'

export class ListAudios implements ListAudiosUseCase {
  private readonly catalog: AudioCatalog

  constructor(catalog: AudioCatalog) {
    this.catalog = catalog
  }

  async execute() {
    try {
      const audios = await this.catalog.list()
      return audios.length === 0 ? fail(noAudios()) : ok(audios)
    } catch {
      return fail(catalogUnavailable())
    }
  }
}
