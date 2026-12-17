import { useMutation, useQueryClient } from '@tanstack/react-query'
import { homeKeys } from '../../../home/adapters/query/home-keys'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { fail, ok } from '../../domain/result'
import type { RegisterWordClickUseCase } from '../../ports/inbound/use-cases'

/**
 * The word-click use case, wrapped as a mutation: a saved click refreshes the Home ranking.
 * It keeps the use case's contract so the script view does not know about TanStack.
 */
export function useRegisterWordClick(): RegisterWordClickUseCase {
  const { audioPractice } = useUseCases()
  const client = useQueryClient()
  const mutation = useMutation({
    mutationFn: async ({ audioId, word }: { audioId: string; word: string }) =>
      unwrap(await audioPractice.registerWordClick.execute(audioId, word)),
    onSuccess: () => client.invalidateQueries({ queryKey: homeKeys.all }),
  })
  return {
    execute: async (audioId, word) => {
      try {
        return ok(await mutation.mutateAsync({ audioId, word }))
      } catch (error) {
        return fail(error as never)
      }
    },
  }
}
