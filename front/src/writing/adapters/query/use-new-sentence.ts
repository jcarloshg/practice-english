import { useMutation, useQueryClient } from '@tanstack/react-query'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { writeKeys } from './writing-keys'

/** Asks for another sentence on the grammar of an existing session. */
export function useNewSentence() {
  const { writing } = useUseCases()
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (sessionId: number) => unwrap(await writing.newSentence.execute(sessionId)),
    onSuccess: (conversation) => {
      client.setQueryData(writeKeys.session(conversation.id), conversation)
      return client.invalidateQueries({ queryKey: writeKeys.sentences() })
    },
  })
}
