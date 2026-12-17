import type { ManagedAudio } from '../../domain/managed-audio'

/** Why a store call failed; adapters throw it, use cases translate it. */
export class AudioStoreError extends Error {
  readonly reason: 'conflict' | 'invalid' | 'not-found' | 'unavailable'

  constructor(reason: AudioStoreError['reason']) {
    super(reason)
    this.reason = reason
  }
}

export interface AudioStore {
  list(): Promise<ManagedAudio[]>
  create(input: { title: string; file: File; script: string }): Promise<ManagedAudio>
  update(id: string, input: { script?: string; file?: File }): Promise<ManagedAudio>
  remove(id: string): Promise<void>
}
