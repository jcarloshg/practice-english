import { useQuery } from '@tanstack/react-query'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import { homeKeys } from './home-keys'

/** Waits for a word: no request is made until one is selected. */
export function useAudiosByWord(word: string | undefined) {
  const { home } = useUseCases()
  return useQuery({
    queryKey: homeKeys.audiosByWord(word ?? ''),
    queryFn: async () => unwrap(await home.listAudiosByWord.execute(word!)),
    enabled: !!word,
    staleTime: 60_000,
  })
}
