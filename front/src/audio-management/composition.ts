import { ApiAudioStore } from './adapters/api-audio-store'
import { CreateManagedAudio, DeleteManagedAudio, ListManagedAudios, UpdateManagedAudio } from './application/manage-audios'
import type { AudioManagementUseCases } from './ports/inbound/use-cases'

// The only place where the management adapters are wired into use cases.
export function createAudioManagement(): AudioManagementUseCases {
  const store = new ApiAudioStore(import.meta.env.VITE_API_URL ?? 'http://localhost:8000')
  return {
    list: new ListManagedAudios(store),
    create: new CreateManagedAudio(store),
    update: new UpdateManagedAudio(store),
    remove: new DeleteManagedAudio(store),
  }
}
