import { useQuery } from '@tanstack/react-query'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { writeKeys } from './writing-keys'

/**
 * The practice on screen. With a session id it loads that session; without one it loads the latest saved
 * session, and `null` data means nothing is saved yet (an empty state, not an error).
 * Never retried: a missing session will not appear by asking again.
 */
export function useConversation(sessionId: number | undefined) {
  const { writing } = useUseCases()
  return useQuery({
    queryKey: sessionId === undefined ? writeKeys.latest() : writeKeys.session(sessionId),
    queryFn: async () =>
      sessionId === undefined ? unwrap(await writing.getLatestConversation.execute()) : unwrap(await writing.getConversation.execute(sessionId)),
    staleTime: 0,
    retry: false,
  })
}
