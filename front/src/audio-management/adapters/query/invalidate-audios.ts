import type { QueryClient } from '@tanstack/react-query'
import { homeKeys } from '../../../home/adapters/query/home-keys'
import { practiceKeys } from '../../../audio-practice/adapters/query/practice-keys'
import { manageKeys } from './manage-keys'

/** After any audio write, every list that shows audios is refreshed (TS-022). */
export function invalidateAudios(client: QueryClient, id?: string) {
  const keys: (readonly unknown[])[] = [manageKeys.all, practiceKeys.audios(), homeKeys.all]
  if (id) keys.push(practiceKeys.audio(id), practiceKeys.waveform(id))
  return Promise.all(keys.map((queryKey) => client.invalidateQueries({ queryKey })))
}
