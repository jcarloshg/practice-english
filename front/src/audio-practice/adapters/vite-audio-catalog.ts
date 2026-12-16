import type { Audio } from '../domain/audio'
import type { AudioCatalog } from '../ports/outbound/audio-catalog'

/** Lists the `.m4a` files given as a map of file path to served URL (the result of Vite's glob import). */
export class ViteAudioCatalog implements AudioCatalog {
  private readonly files: Record<string, string>

  constructor(files: Record<string, string>) {
    this.files = files
  }

  async list(): Promise<Audio[]> {
    return Object.entries(this.files)
      .filter(([path]) => path.toLowerCase().endsWith('.m4a'))
      .map(([path, src]) => {
        const file = path.split('/').pop() ?? path
        const name = file.replace(/\.m4a$/i, '')
        return { id: file, name, src }
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  }
}
