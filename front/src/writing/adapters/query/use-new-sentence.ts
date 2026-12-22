import { useMutation, useQueryClient } from '@tanstack/react-query'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { refreshModelsIfRejected } from './refresh-models'
import { writeKeys } from './writing-keys'

/** Asks for another sentence on the grammar of an existing session. */
export function useNewSentence(model?: string) {
  const { writing } = useUseCases()
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (sessionId: number) => unwrap(await writing.newSentence.execute(sessionId, model)),
    onError: (error) => refreshModelsIfRejected(client, error),
    onSuccess: (conversation) => {
      client.setQueryData(writeKeys.session(conversation.id), conversation)
      return client.invalidateQueries({ queryKey: writeKeys.sentences() })
    },
  })
}
