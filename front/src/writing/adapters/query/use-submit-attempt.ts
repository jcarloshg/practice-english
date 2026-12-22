import { useMutation, useQueryClient } from '@tanstack/react-query'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { refreshModelsIfRejected } from './refresh-models'
import { writeKeys } from './writing-keys'

/** Scores an answer. The conversation is refreshed, so the new attempt appears from the server's data. */
export function useSubmitAttempt(model?: string) {
  const { writing } = useUseCases()
  const client = useQueryClient()
  return useMutation({
    mutationFn: async ({ sentenceId, answer }: { sentenceId: number; answer: string }) =>
      unwrap(await writing.submitAttempt.execute(sentenceId, answer, model)),
    onError: (error) => refreshModelsIfRejected(client, error),
    onSuccess: () => client.invalidateQueries({ queryKey: writeKeys.all }),
  })
}
