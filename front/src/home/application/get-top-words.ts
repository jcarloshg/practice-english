import { TOP_WORDS_LIMIT } from '../domain/home'
import { topWordsFailed } from '../domain/errors'
import { fail, ok } from '../domain/result'
import type { GetTopWordsUseCase } from '../ports/inbound/use-cases'
import type { WordInsights } from '../ports/outbound/word-insights'

export class GetTopWords implements GetTopWordsUseCase {
  private readonly insights: WordInsights

  constructor(insights: WordInsights) {
    this.insights = insights
  }

  async execute() {
    try {
      return ok(await this.insights.topWords(TOP_WORDS_LIMIT))
    } catch {
      return fail(topWordsFailed())
    }
  }
}
