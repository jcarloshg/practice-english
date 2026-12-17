import { alreadyExists, invalidInput, notFound, unavailable, type ManageError } from '../domain/errors'
import { fail, ok, type Result } from '../domain/result'
import type { ManagedAudio } from '../domain/managed-audio'
import type {
  CreateManagedAudioUseCase,
  DeleteManagedAudioUseCase,
  ListManagedAudiosUseCase,
  UpdateManagedAudioUseCase,
} from '../ports/inbound/use-cases'
import { AudioStoreError, type AudioStore } from '../ports/outbound/audio-store'

function toError(error: unknown): ManageError {
  if (error instanceof AudioStoreError) {
    if (error.reason === 'conflict') return alreadyExists()
    if (error.reason === 'invalid') return invalidInput()
    if (error.reason === 'not-found') return notFound()
  }
  return unavailable()
}

async function run<T>(action: () => Promise<T>): Promise<Result<T, ManageError>> {
  try {
    return ok(await action())
  } catch (error) {
    return fail(toError(error))
  }
}

export class ListManagedAudios implements ListManagedAudiosUseCase {
  private readonly store: AudioStore
  constructor(store: AudioStore) {
    this.store = store
  }
  execute() {
    return run(() => this.store.list())
  }
}

export class CreateManagedAudio implements CreateManagedAudioUseCase {
  private readonly store: AudioStore
  constructor(store: AudioStore) {
    this.store = store
  }
  execute(input: { title: string; file: File; script: string }): Promise<Result<ManagedAudio, ManageError>> {
    if (!input.title.trim()) return Promise.resolve(fail(invalidInput()))
    return run(() => this.store.create({ ...input, title: input.title.trim() }))
  }
}

export class UpdateManagedAudio implements UpdateManagedAudioUseCase {
  private readonly store: AudioStore
  constructor(store: AudioStore) {
    this.store = store
  }
  execute(id: string, input: { script?: string; file?: File }) {
    return run(() => this.store.update(id, input))
  }
}

export class DeleteManagedAudio implements DeleteManagedAudioUseCase {
  private readonly store: AudioStore
  constructor(store: AudioStore) {
    this.store = store
  }
  execute(id: string) {
    return run(() => this.store.remove(id))
  }
}
