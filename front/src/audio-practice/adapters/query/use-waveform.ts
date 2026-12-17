import { useQuery } from '@tanstack/react-query'
import { unwrap } from '../../../query/unwrap'
import { useUseCases } from '../../../use-cases-context'
import type { Audio } from '../../domain/audio'
import { practiceKeys } from './practice-keys'

/** Peaks of the selected audio; the file does not change for an id, so they stay for the session. */
export function useWaveform(audio: Audio | undefined) {
  const { audioPractice } = useUseCases()
  return useQuery({
    queryKey: practiceKeys.waveform(audio?.id ?? ''),
    queryFn: async () => unwrap(await audioPractice.loadWaveform.execute(audio!)),
    enabled: !!audio,
    staleTime: Infinity,
  })
}
