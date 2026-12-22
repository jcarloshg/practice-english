import { useQuery } from '@tanstack/react-query'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { writeKeys } from './writing-keys'

/** The enabled models. Never retried: the selector offers "Try again". */
export function useModels() {
  const { writing } = useUseCases()
  return useQuery({
    queryKey: writeKeys.models(),
    queryFn: async () => unwrap(await writing.listModels.execute()),
    staleTime: 0,
    retry: false,
  })
}
