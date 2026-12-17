import { useMutation, useQueryClient } from '@tanstack/react-query'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { invalidateAudios } from './invalidate-audios'

export function useUpdateAudio() {
  const { audioManagement } = useUseCases()
  const client = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...input }: { id: string; script?: string; file?: File }) =>
      unwrap(await audioManagement.update.execute(id, input)),
    onSuccess: (_audio, { id }) => invalidateAudios(client, id),
  })
}
