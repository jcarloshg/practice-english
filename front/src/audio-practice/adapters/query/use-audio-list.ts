import { useQuery } from '@tanstack/react-query'
import { errorKind } from '../../../query/error-message'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { practiceKeys } from './practice-keys'

export function useAudioList() {
  const { audioPractice } = useUseCases()
  return useQuery({
    queryKey: practiceKeys.audios(),
    queryFn: async () => unwrap(await audioPractice.listAudios.execute()),
    staleTime: 60_000,
    // An empty catalog is an answer, not a failure: retrying would not change it.
    retry: (count, error) => errorKind(error) !== 'NoAudios' && count < 2,
  })
}
