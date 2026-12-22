import { useMutation, useQueryClient } from '@tanstack/react-query'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { refreshModelsIfRejected } from './refresh-models'
import { writeKeys } from './writing-keys'

/** Saves the grammar and gets the first sentence. The new session becomes the latest one. */
export function useStartPractice(model?: string) {
  const { writing } = useUseCases()
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (grammar: string) => unwrap(await writing.startPractice.execute(grammar, model)),
    onError: (error) => refreshModelsIfRejected(client, error),
    onSuccess: (conversation) => {
      client.setQueryData(writeKeys.session(conversation.id), conversation)
      return client.invalidateQueries({ queryKey: writeKeys.sentences() })
    },
  })
}
