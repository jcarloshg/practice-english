import { useMutation, useQueryClient } from '@tanstack/react-query'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { invalidateAudios } from './invalidate-audios'

export function useCreateAudio() {
  const { audioManagement } = useUseCases()
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (input: { title: string; file: File; script: string }) => unwrap(await audioManagement.create.execute(input)),
    onSuccess: () => invalidateAudios(client),
  })
}
