import type { Audio } from '../../domain/audio'

export interface AudioCatalog {
  list(): Promise<Audio[]>
}
