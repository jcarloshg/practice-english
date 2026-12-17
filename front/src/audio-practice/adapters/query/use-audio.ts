import { useQuery } from '@tanstack/react-query'
import { errorKind } from '../../../query/error-message'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { practiceKeys } from './practice-keys'

/** One audio by id, for deep links such as /listening?audio=3. */
export function useAudio(id: string | undefined) {
  const { audioPractice } = useUseCases()
  return useQuery({
    queryKey: practiceKeys.audio(id ?? ''),
    queryFn: async () => unwrap(await audioPractice.getAudio.execute(id!)),
    enabled: !!id,
    staleTime: 5 * 60_000,
    // A missing audio will not appear by asking again.
    retry: (count, error) => errorKind(error) !== 'AudioNotFound' && count < 1,
  })
}
