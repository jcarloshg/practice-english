import type { LevelScore, Stats } from '../domain/model-analysis'
import type { AnalysisGateway } from '../ports/model-analysis'

const FAILED = 'We could not analyse the file. Check that the API is running and try again.'

interface ApiAnalysis {
  total: number
  overall: Stats
  by_level: Stats[]
  by_type: Stats[]
  by_word: Stats[]
  level_scores?: LevelScore[]
}

export class ApiAnalysisGateway implements AnalysisGateway {
  private readonly baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '')
  }

  async analyse(file: File) {
    const body = new FormData()
    body.append('file', file)
    const response = await fetch(`${this.baseUrl}/model-analysis`, { method: 'POST', body }).catch(() => null)
    if (!response) throw new Error(FAILED)
    if (!response.ok) {
      const error: { message?: unknown } = await response.json().catch(() => ({}))
      throw new Error(typeof error.message === 'string' ? error.message : FAILED)
    }
    const { total, overall, by_level, by_type, by_word, level_scores = [] }: ApiAnalysis = await response.json()
    return { total, overall, byLevel: by_level, byType: by_type, byWord: by_word, levelScores: level_scores }
  }
}
