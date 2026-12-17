import { audiosFailed } from '../domain/errors'
import { fail, ok } from '../domain/result'
import type { ListAudiosByWordUseCase } from '../ports/inbound/use-cases'
import type { WordInsights } from '../ports/outbound/word-insights'

export class ListAudiosByWord implements ListAudiosByWordUseCase {
  private readonly insights: WordInsights

  constructor(insights: WordInsights) {
    this.insights = insights
  }

  async execute(word: string) {
    try {
      return ok(await this.insights.audiosWithWord(word))
    } catch {
      return fail(audiosFailed(word))
    }
  }
}
