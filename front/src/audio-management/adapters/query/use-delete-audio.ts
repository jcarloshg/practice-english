import { useMutation, useQueryClient } from '@tanstack/react-query'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { invalidateAudios } from './invalidate-audios'

export function useDeleteAudio() {
  const { audioManagement } = useUseCases()
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => unwrap(await audioManagement.remove.execute(id)),
    onSuccess: (_void, id) => invalidateAudios(client, id),
  })
}
