import type { TranslationScore } from '../domain/model-analysis'

/** Rejects when the scores cannot be loaded. */
export interface ScoreGateway {
  listScores(): Promise<TranslationScore[]>
}

export interface ModelAnalysisUseCases {
  listScores: { execute(): Promise<TranslationScore[]> }
}
