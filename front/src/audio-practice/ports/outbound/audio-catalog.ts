import type { Audio } from '../../domain/audio'

export interface AudioCatalog {
  list(): Promise<Audio[]>
  /** The audio with this id, or undefined when it does not exist. */
  get(id: string): Promise<Audio | undefined>
}
