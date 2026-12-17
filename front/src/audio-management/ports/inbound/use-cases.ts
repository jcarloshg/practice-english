import type { ManageError } from '../../domain/errors'
import type { ManagedAudio } from '../../domain/managed-audio'
import type { Result } from '../../domain/result'

export interface ListManagedAudiosUseCase {
  execute(): Promise<Result<ManagedAudio[], ManageError>>
}
export interface CreateManagedAudioUseCase {
  execute(input: { title: string; file: File; script: string }): Promise<Result<ManagedAudio, ManageError>>
}
export interface UpdateManagedAudioUseCase {
  execute(id: string, input: { script?: string; file?: File }): Promise<Result<ManagedAudio, ManageError>>
}
export interface DeleteManagedAudioUseCase {
  execute(id: string): Promise<Result<void, ManageError>>
}

export interface AudioManagementUseCases {
  list: ListManagedAudiosUseCase
  create: CreateManagedAudioUseCase
  update: UpdateManagedAudioUseCase
  remove: DeleteManagedAudioUseCase
}
