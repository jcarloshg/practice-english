import { useQuery } from '@tanstack/react-query'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { homeKeys } from './home-keys'

export function useTopWords() {
  const { home } = useUseCases()
  return useQuery({
    queryKey: homeKeys.words(),
    queryFn: async () => unwrap(await home.getTopWords.execute()),
    staleTime: 30_000,
  })
}
