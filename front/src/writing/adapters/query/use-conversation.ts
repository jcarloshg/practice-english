import { useQuery } from '@tanstack/react-query'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { writeKeys } from './writing-keys'

/**
 * The practice on screen. With a session id it loads that session; without one it is a new practice: `null`
 * data and no request (the saved practices are listed on the Write home instead).
 * Never retried: a missing session will not appear by asking again.
 */
export function useConversation(sessionId: number | undefined) {
  const { writing } = useUseCases()
  return useQuery({
    queryKey: sessionId === undefined ? writeKeys.latest() : writeKeys.session(sessionId),
    queryFn: async () => (sessionId === undefined ? null : unwrap(await writing.getConversation.execute(sessionId))),
    staleTime: 0,
    retry: false,
  })
}
