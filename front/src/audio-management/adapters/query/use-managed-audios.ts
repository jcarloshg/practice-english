import { useQuery } from '@tanstack/react-query'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { manageKeys } from './manage-keys'

export function useManagedAudios() {
  const { audioManagement } = useUseCases()
  return useQuery({
    queryKey: manageKeys.list(),
    queryFn: async () => unwrap(await audioManagement.list.execute()),
    staleTime: 60_000,
  })
}
