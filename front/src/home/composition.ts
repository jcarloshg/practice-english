import { ApiWordInsights } from './adapters/api-word-insights'
import { GetTopWords } from './application/get-top-words'
import { ListAudiosByWord } from './application/list-audios-by-word'
import type { HomeUseCases } from './ports/inbound/use-cases'

// The only place where the home adapters are wired into use cases.
export function createHome(): HomeUseCases {
  const insights = new ApiWordInsights(import.meta.env.VITE_API_URL ?? 'http://localhost:8000')
  return { getTopWords: new GetTopWords(insights), listAudiosByWord: new ListAudiosByWord(insights) }
}
