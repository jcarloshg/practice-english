import { useQuery } from '@tanstack/react-query'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { writeKeys } from './writing-keys'

/** Every sentence the learner has practiced, newest first. Never retried: the page offers "Try again". */
export function useSentences() {
  const { writing } = useUseCases()
  return useQuery({
    queryKey: writeKeys.sentences(),
    queryFn: async () => unwrap(await writing.listSentences.execute()),
    staleTime: 0,
    retry: false,
  })
}
